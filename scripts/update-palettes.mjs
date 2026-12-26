// Rebuilds src/data/frameworks/*.ts from the latest official npm packages.
//
//   npm run palettes:update
//
// Packages are downloaded to a temporary folder and only read as text: none of
// their code is run or installed. Review the diff before committing it.
import { execFile } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";

const run = promisify(execFile);
const OUTPUT = fileURLToPath(new URL("../src/data/frameworks/", import.meta.url));

const NEUTRALS = new Set([
  "Black", "White", "Gray", "Grey", "Slate", "Zinc", "Neutral", "Stone", "Mauve", "Olive", "Mist",
  "Taupe", "Sage", "Sand", "Cool Gray", "Warm Gray", "Dark", "Light Gray", "Dark Gray", "Gray Cool", "Gray Warm",
]);

// ---------------------------------------------------------------- color values

const toHexPart = (value) => Math.round(value).toString(16).padStart(2, "0");

/** oklch -> sRGB, clipped to the gamut like browsers do on an sRGB screen */
const oklchToHex = (lightness, chroma, hue) => {
  const a = chroma * Math.cos((hue * Math.PI) / 180);
  const b = chroma * Math.sin((hue * Math.PI) / 180);
  const l = (lightness + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (lightness - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (lightness - 0.0894841775 * a - 1.291485548 * b) ** 3;
  const channels = [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ].map((value) => {
    const channel = Math.min(1, Math.max(0, value));
    return 255 * (channel <= 0.0031308 ? 12.92 * channel : 1.055 * channel ** (1 / 2.4) - 0.055);
  });
  return `#${channels.map(toHexPart).join("")}`;
};

const toHex = (raw) => {
  const value = raw.trim().toLowerCase();
  if (/^#[0-9a-f]{6}$/.test(value)) return value;
  if (/^#[0-9a-f]{3}$/.test(value)) return `#${[...value.slice(1)].map((c) => c + c).join("")}`;
  const rgb = value.match(/^rgb\((\d+), ?(\d+), ?(\d+)\)$/);
  if (rgb) return `#${rgb.slice(1).map((n) => toHexPart(Number(n))).join("")}`;
  const oklch = value.match(/^oklch\(([\d.]+)% ([\d.]+) ([\d.]+|none)\)$/);
  if (oklch) return oklchToHex(oklch[1] / 100, Number(oklch[2]), oklch[3] === "none" ? 0 : Number(oklch[3]));
  throw new Error(`Unknown color value: ${raw}`);
};

/** "deepPurple" -> "Deep Purple", "light-gray" -> "Light Gray" */
const toTitle = (key) =>
  key.replace(/([a-z])([A-Z])/g, "$1 $2").replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());

const shade = (family, step, value, category) => {
  const title = toTitle(family);
  return {
    name: step === undefined ? title : `${title} ${step}`,
    hex: toHex(value),
    category: category ?? (NEUTRALS.has(title) ? "neutral" : "primary"),
  };
};

/** Reads `family: { 50: "#fff" }`, `family: ["#fff"]` and `family: "#fff"` out of JavaScript or JSON */
const readObject = (source, firstStep = 0) => {
  const rows = [];
  const pattern = /["']?([a-zA-Z]+)["']?\s*[:=]\s*(?:\{([^{}]*(?:\{[^{}]*\}[^{}]*)*)\}|\[([^\]]*)\]|["'](#[0-9a-fA-F]{3,6})["'])/g;
  for (const [, family, object, list, single] of source.matchAll(pattern)) {
    if (single) rows.push(shade(family, undefined, single));
    for (const [i, [hex]] of [...(list ?? "").matchAll(/#[0-9a-fA-F]{6}/g)].entries()) {
      rows.push(shade(family, i + firstStep, hex));
    }
    for (const [, step, hex] of (object ?? "").matchAll(/["']?(\d+)["']?:\s*(?:\{\s*value:\s*)?["'](#[0-9a-fA-F]{6})["']/g)) {
      rows.push(shade(family, step, hex));
    }
  }
  return rows;
};

const between = (source, start, end) => {
  const from = source.indexOf(start);
  const to = source.indexOf(end, from + start.length);
  if (from < 0 || to < 0) throw new Error(`Could not find "${start}"`);
  return source.slice(from + start.length, to);
};

// ------------------------------------------------------------------ frameworks

const FRAMEWORKS = {
  tailwind: {
    package: "tailwindcss",
    note: " (theme.css). Upstream values are oklch(); these are their sRGB hex equivalents.",
    extract: ({ read }) =>
      [...read("theme.css").matchAll(/--color-([a-z]+)(?:-(\d+))?: ([^;]+);/g)].map(([, family, step, value]) =>
        shade(family, step, value)
      ),
  },
  material: {
    package: "@mui/material",
    note: " (colors)",
    extract: ({ read, list }) => {
      const files = list("colors").filter((file) => /^[a-zA-Z]+\.js$/.test(file) && !/^(index|common)\./.test(file));
      const rows = files.flatMap((file) =>
        [...read(`colors/${file}`).matchAll(/^\s+(A?\d+): '(#[0-9a-f]+)'/gm)].map(([, step, value]) =>
          shade(file.replace(".js", ""), step, value)
        )
      );
      const common = read("colors/common.js");
      return [...rows, ...["black", "white"].map((name) => shade(name, undefined, common.match(new RegExp(`${name}: '(#[0-9a-f]+)'`))[1]))];
    },
  },
  chakra: {
    package: "@chakra-ui/react",
    note: " (theme/tokens/colors)",
    extract: ({ read }) => {
      const source = read("dist/cjs/theme/tokens/colors.cjs");
      const mono = ["black", "white"].map((name) => shade(name, undefined, source.match(new RegExp(`${name}: \\{ value: "(#[0-9a-fA-F]+)"`))[1]));
      // The alpha palettes are rgba() values, which readObject skips
      return [...readObject(between(source, "defineTokens.colors({", "\n})")), ...mono];
    },
  },
  radix: {
    package: "@radix-ui/colors",
    note: " (light scales)",
    extract: ({ read, list }) =>
      list(".")
        .filter((file) => /^[a-z]+\.css$/.test(file))
        .flatMap((file) =>
          // What follows @supports are the wide-gamut (P3) versions
          [...read(file).split("@supports")[0].matchAll(/--([a-z]+)-(\d+): (#[0-9a-f]+);/g)].map(([, family, step, value]) =>
            shade(family, step, value)
          )
        ),
  },
  prime: {
    package: "@primeuix/themes",
    note: " (Aura preset, used by PrimeReact 11). Primary is Aura's default, Emerald.",
    extract: ({ read }) => {
      const source = read("dist/aura/base/index.mjs");
      const rows = [...source.matchAll(/([a-z]+):\{(50:"#[^}]*)\}/g)]
        // The same palettes are repeated for the light and dark surfaces
        .filter(([, family], i, all) => all.findIndex((match) => match[1] === family) === i)
        .flatMap(([block]) => readObject(block));
      const primary = toTitle(source.match(/primary:\{50:"\{([a-z]+)\.50\}"/)[1]);
      return [...rows, ...rows.filter(({ name }) => name.startsWith(`${primary} `)).map((row) => ({ ...row, name: row.name.replace(primary, "Primary") }))];
    },
  },
  open: {
    package: "open-color",
    note: "",
    extract: ({ read }) => readObject(read("open-color.json")),
  },
  spectrum: {
    package: "@adobe/spectrum-tokens",
    note: " (Spectrum 2)",
    extract: ({ read }) => {
      const tokens = Object.entries(JSON.parse(read("src/color-palette.json"))).flatMap(([key, token]) => {
        const match = key.match(/^([a-z]+)-(\d+)$/);
        return match && token.sets ? [{ family: match[1], step: Number(match[2]), sets: token.sets }] : [];
      });
      tokens.sort((a, b) => a.family.localeCompare(b.family) || a.step - b.step);
      return ["light", "dark"].flatMap((theme) =>
        tokens.map(({ family, step, sets }) =>
          shade(family, step, sets[theme].value, `${toTitle(theme)}/${toTitle(family)}`)
        )
      );
    },
  },
  antd: {
    package: "@ant-design/colors",
    note: "; Gray from https://ant.design/docs/spec/colors",
    extract: ({ read }) => {
      const source = read("lib/presets.js");
      const rows = [...source.matchAll(/const ([a-z]+) = exports\.\1 = (\[[^\]]*\])/g)]
        .filter(([, family]) => !/^gr[ae]y$/.test(family))
        .flatMap(([, family, list]) => readObject(`${family === "geekblue" ? "geekBlue" : family}: ${list}`, 1));
      // The neutral palette is only published on the documentation site
      const gray = [
        "#ffffff", "#fafafa", "#f5f5f5", "#f0f0f0", "#d9d9d9", "#bfbfbf", "#8c8c8c",
        "#595959", "#434343", "#262626", "#1f1f1f", "#141414", "#000000",
      ];
      return [...rows, ...gray.map((value, i) => shade("gray", i + 1, value))];
    },
  },
  bootstrap: {
    package: "bootstrap",
    note: " (scss/_variables.scss)",
    extract: ({ read }) => {
      const variables = [...read("scss/_variables.scss").matchAll(/^\$(gray-\d+|[a-z]+):\s+(#[0-9a-f]+) !default;/gm)];
      return variables.flatMap(([, key, value]) => {
        if (key.startsWith("gray-")) return [shade("gray", key.slice(5), value)];
        if (key === "white" || key === "black") return [shade(key, undefined, value)];
        // Same mix as Bootstrap's tint-color() and shade-color()
        const base = [1, 3, 5].map((i) => parseInt(toHex(value).slice(i, i + 2), 16));
        return [100, 200, 300, 400, 500, 600, 700, 800, 900].map((step) => {
          const weight = Math.abs(step - 500) / 500;
          const target = step < 500 ? 255 : 0;
          return shade(key, step, `#${base.map((c) => toHexPart(target * weight + c * (1 - weight))).join("")}`);
        });
      });
    },
  },
  carbon: {
    package: "@carbon/colors",
    note: "",
    extract: ({ read }) =>
      [...read("lib/index.js").matchAll(/^const ([a-z]+[A-Za-z]*?)(\d*) = "(#[0-9a-f]+)";/gm)]
        .filter(([, family]) => !family.endsWith("Hover"))
        .map(([, family, step, value]) => shade(family, step || undefined, value)),
  },
  mantine: {
    package: "@mantine/core",
    note: " (DEFAULT_COLORS)",
    extract: ({ read }) => readObject(between(read("cjs/core/MantineProvider/default-colors.cjs"), "DEFAULT_COLORS = {", "\n}")),
  },
  tocas: {
    package: "tocas",
    note: " (dist/tocas.css)",
    extract: ({ read }) =>
      [...read("dist/tocas.css").matchAll(/--ts-((?:light|dark)-gray|primary|warning|positive|negative)-(\d+): (#[0-9a-f]+|rgb\([^)]*\))/g)]
        .map(([, family, step, value]) =>
          shade(family, step, value, /gray|primary/.test(family) ? undefined : "feedback")
        ),
  },
  primer: {
    package: "@primer/primitives",
    note: " (base colors of the light and dark themes)",
    extract: ({ read }) =>
      ["light", "dark"].flatMap((theme) => {
        const source = read(`dist/internalCss/${theme}.css`);
        // The same values are repeated for the system setting and for the explicit theme.
        // Six digits only: "transparent" is written with eight
        const values = new Map();
        for (const [, key, value] of source.matchAll(/--base-color-([a-z]+(?:-\d+)?): (#[0-9a-f]{6});/g)) {
          if (values.has(key) && values.get(key) !== value) throw new Error(`${theme} ${key} has two values`);
          values.set(key, value);
        }
        return [...values].map(([key, value]) => {
          const [family, step] = key.split("-");
          return shade(family, step, value, `${toTitle(theme)}/${toTitle(family)}`);
        });
      }),
  },
  uswds: {
    package: "@uswds/uswds",
    note: " (system color tokens)",
    extract: ({ read, list }) => {
      const folder = "packages/uswds-core/src/styles/tokens/color";
      return list(folder)
        .map((file) => file.match(/^_(.+)\.scss$/)?.[1])
        .filter((family) => family && !/^(index|global|.+-transparent)$/.test(family))
        .sort()
        .flatMap((family) => {
          // Shades that a family does not have are set to false
          const readShades = (source, name) =>
            [...source.matchAll(/(\d+): (#[0-9a-fA-F]+)/g)].map(([, step, value]) => shade(name, step, value));
          const [regular, vivid = ""] = read(`${folder}/_${family}.scss`).split('"vivid": (');
          return [...readShades(regular, family), ...readShades(vivid, `${family}-vivid`)];
        });
    },
  },
  angular: {
    package: "@angular/material",
    note: " (Material 3 palettes)",
    extract: ({ read }) =>
      // The main scale comes first; the secondary and neutral ones after it only support it in a theme
      [...read("core/theming/_palettes.scss").matchAll(/^\$([a-z-]+)-palette: _patch-error-palette\(\(([^()]*)/gm)].flatMap(
        ([, family, tones]) =>
          [...tones.matchAll(/(\d+): (#[0-9a-f]+)/g)].map(([, step, value]) => shade(family, step, value))
      ),
  },
};

// ---------------------------------------------------------------------- output

const getFamily = (name) => name.replace(/ A?\d+$/, "");
const getStep = (name) => Number(name.match(/(\d+)$/)?.[1] ?? 0) + (/ A\d+$/.test(name) ? 10000 : 0);
const getKey = ({ name, category }) => (category.includes("/") ? `${category.split("/")[0]} ${name}` : name);

const readCurrent = (file) =>
  existsSync(file)
    ? [...readFileSync(file, "utf8").matchAll(/name: "([^"]+)", hex: "([^"]+)", category: "([^"]+)"/g)].map(
        ([, name, hex, category]) => ({ name, hex, category })
      )
    : [];

const render = (id, { package: packageName, note }, version, rows) => {
  const block = (list) => {
    const families = Map.groupBy(list, ({ name }) => getFamily(name));
    return [...families]
      .map(([family, shades]) =>
        [`  // ${family}`, ...shades.map(({ name, hex, category }, i) => {
          const isLast = i === shades.length - 1 && family === [...families.keys()].at(-1);
          return `  { name: "${name}", hex: "${hex}", category: "${category}", framework: "${id}" }${isLast ? "" : ","}`;
        })].join("\n")
      )
      .join("\n\n");
  };
  const header = `import { ColorData } from "../colors";\n\n// Source: ${packageName}@${version}${note}\n`;
  if (!rows.some(({ category }) => category.includes("/"))) return `${header}export const ${id}Colors: ColorData[] = [\n${block(rows)}\n];\n`;
  const [light, dark] = ["Light/", "Dark/"].map((theme) => block(rows.filter(({ category }) => category.startsWith(theme))));
  return `${header}
// Light theme colors
const lightColors: ColorData[] = [
${light}
];

// Dark theme colors
const darkColors: ColorData[] = [
${dark}
];

export const ${id}Colors: ColorData[] = [...lightColors, ...darkColors];
`;
};

const updateFramework = async (id, framework, tempDir) => {
  const dir = join(tempDir, id);
  mkdirSync(dir);
  const { stdout } = await run("npm", ["pack", `${framework.package}@latest`, "--silent", "--pack-destination", dir]);
  await run("tar", ["-xzf", join(dir, stdout.trim().split("\n").at(-1)), "-C", dir]);

  const root = join(dir, "package");
  const read = (path) => readFileSync(join(root, path), "utf8");
  const list = (path) => readdirSync(join(root, path)).sort();
  const { version } = JSON.parse(read("package.json"));
  const rows = framework.extract({ read, list });

  const file = join(OUTPUT, `${id}.ts`);
  const current = readCurrent(file);
  // A package that moved its files or changed its format must not empty the bank
  if (rows.length < current.length * 0.8) {
    throw new Error(`found ${rows.length} colors instead of about ${current.length}: has the package changed its format?`);
  }
  if (new Set(rows.map(getKey)).size !== rows.length) throw new Error("found the same color name twice");

  // Known families keep their place so the diff only shows real changes
  const known = [...new Set(current.map(({ name }) => getFamily(name)))];
  const found = [...new Set(rows.map(({ name }) => getFamily(name)))];
  const order = [...known.filter((family) => found.includes(family)), ...found.filter((family) => !known.includes(family))];
  const theme = ({ category }) => (category.startsWith("Dark/") ? 1 : 0);
  rows.sort(
    (a, b) =>
      theme(a) - theme(b) ||
      order.indexOf(getFamily(a.name)) - order.indexOf(getFamily(b.name)) ||
      getStep(a.name) - getStep(b.name)
  );
  writeFileSync(file, render(id, framework, version, rows));

  const before = new Map(current.map((row) => [getKey(row), row.hex]));
  const after = new Map(rows.map((row) => [getKey(row), row.hex]));
  const added = [...after.keys()].filter((key) => !before.has(key));
  const removed = [...before.keys()].filter((key) => !after.has(key));
  const changed = [...after].filter(([key, hex]) => before.has(key) && before.get(key) !== hex);
  return `${framework.package}@${version}: ${rows.length} colors, ${added.length} added, ${removed.length} removed, ${changed.length} changed`;
};

const tempDir = mkdtempSync(join(tmpdir(), "palettes-"));
try {
  const ids = Object.keys(FRAMEWORKS);
  const results = await Promise.allSettled(ids.map((id) => updateFramework(id, FRAMEWORKS[id], tempDir)));
  results.forEach((result, i) => {
    if (result.status === "fulfilled") return console.log(`✓ ${result.value}`);
    process.exitCode = 1;
    console.error(`✗ ${ids[i]} left as it was: ${result.reason.message}`);
  });
} finally {
  rmSync(tempDir, { recursive: true, force: true });
}
