import type { IncomingMessage, ServerResponse } from "node:http";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { runnerImport, type Plugin, type PreviewServer, type ViteDevServer } from "vite";
import { API_ADDRESSES, API_PATH } from "../src/data/api.ts";
import { API_PAGE } from "../src/data/pages.ts";

const root = path.resolve(import.meta.dirname, "..");

interface Api {
  buildApiFiles: () => [path: string, answer: object][];
  answerClosest: (address: string) => Response;
  answerPalette: (address: string) => Response;
}

const loadApi = async () => {
  const { module } = await runnerImport<Api>(path.join(root, "src/lib/api.ts"), {
    configFile: false,
    resolve: { alias: { "@": path.join(root, "src") } },
  });
  return module;
};

const replace = (page: string, from: string | RegExp, to: string) => {
  const next = page.replace(from, () => to);
  if (next === page) throw new Error(`index.html has no ${from}, which the page of the API replaces`);
  return next;
};

/** The page that documents the API is the same app, but search engines and link previews need its own texts */
const buildApiPage = (index: string, site: string) => {
  const { title, description } = API_PAGE;
  const list = API_ADDRESSES.map(
    ({ path: address, description }) =>
      `<li><a href="${site}/${API_PATH}${address}" class="font-semibold underline">/${API_PATH}${address}</a>: ${description}</li>`
  ).join("\n          ");
  return [
    [/<title>.*?<\/title>/, `<title>${title}</title>`],
    [/<meta name="description" content=".*?" \/>/, `<meta name="description" content="${description}" />`],
    [/<meta property="og:title" content=".*?" \/>/, `<meta property="og:title" content="${title}" />`],
    [/<meta property="og:description" content=".*?" \/>/, `<meta property="og:description" content="${description}" />`],
    [`<meta property="og:url" content="${site}/" />`, `<meta property="og:url" content="${site}${API_PAGE.path}" />`],
    [/<link rel="canonical" href=".*?"/, `<link rel="canonical" href="${site}${API_PAGE.path}"`],
    [
      /<noscript>[\s\S]*<\/noscript>/,
      `<noscript>
      <main class="flex max-w-[640px] flex-col gap-4 p-4 text-base desk:p-8">
        <h1 class="type-wide text-3xl font-bold">FrameHex API</h1>
        <p>${description}</p>
        <ul class="flex flex-col gap-2">
          ${list}
        </ul>
      </main>
    </noscript>`,
    ],
  ].reduce((page, [from, to]) => replace(page, from, to as string), index);
};

/** `npm run dev` and `npm run preview` answer like the real site */
const serveApi = ({ config, middlewares }: ViteDevServer | PreviewServer) => {
  const start = `${config.base}${API_PATH}`;
  let files: Map<string, object> | undefined;
  middlewares.use(async (request: IncomingMessage, response: ServerResponse, next: (error?: unknown) => void) => {
    if (!request.url?.startsWith(start)) return next();
    try {
      const api = await loadApi();
      const address = new URL(request.url.slice(start.length), `http://${request.headers.host}`);
      const name = address.pathname.slice(1);
      files ??= new Map(api.buildApiFiles());
      const file = files.get(name);
      const answers = { closest: api.answerClosest, palette: api.answerPalette };
      const answer = answers[name as keyof typeof answers]?.(address.href) ?? (file && Response.json(file));
      if (!answer) return next();
      response.writeHead(answer.status, Object.fromEntries(answer.headers));
      response.end(await answer.text());
    } catch (error) {
      next(error);
    }
  });
};

export const apiPlugin: Plugin = {
  name: "api",
  configureServer: serveApi,
  configurePreviewServer: serveApi,
  async writeBundle({ dir = "dist" }) {
    const { buildApiFiles } = await loadApi();
    for (const folder of ["frameworks", "colors"]) mkdirSync(path.join(dir, API_PATH, folder), { recursive: true });
    for (const [name, answer] of buildApiFiles()) writeFileSync(path.join(dir, API_PATH, name), JSON.stringify(answer));
    const index = readFileSync(path.join(dir, "index.html"), "utf8");
    writeFileSync(path.join(dir, "api.html"), buildApiPage(index, process.env.VITE_SITE_URL ?? ""));
  },
};
