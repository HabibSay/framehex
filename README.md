# <img src="public/favicon.svg" alt="" width="32" height="32"> FrameHex

Every official color of 15 web UI frameworks on one wall: find a color, copy it,
or see its closest match in the other frameworks.

**[Open FrameHex](https://framehex.pages.dev/)**

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/screenshot-dark.png">
  <img src="docs/screenshot-light.png" alt="FrameHex: a wall of colors sorted by name, the list of blue families below it, and the details of the selected color, Blue 500 from Tailwind CSS">
</picture>

## What you can do

- **Browse.** The wall sorts every color under ten everyday names, from light to
  dark. Click a name, a shade or any tile, or move with the arrow keys.
- **Search.** Type a color name, or a HEX code to find the closest colors to it.
- **Copy.** Take a color as HEX, RGB, HSL, OKLCH or a CSS variable, and check how
  readable white and black text are on it.
- **Compare.** See the closest color of every framework side by side.
- **Generate a palette.** Get five official shades that work together, from every
  framework or from one. Lock the colors you like and generate the others.
- **Try your palette.** See your colors on a website and a phone app, with full
  color vision or the most common kinds of color blindness. FrameHex lists which
  pairs are readable, and suggests the closest official shade that fixes the
  others.
- **Take it with you.** Copy the palette as CSS variables, a Tailwind v4 theme, a
  Tailwind v3 configuration, SCSS or JSON, send its link, or download it as an
  image in one of three styles.
- **Share a view.** The address of the page holds what you see, so a link or a
  bookmark opens the same view. For example,
  [`?view=compare&color=tailwind-blue-500`](https://framehex.pages.dev/?view=compare&color=tailwind-blue-500)
  compares Tailwind's Blue 500 with the other frameworks.
- **Call it from your code.** The [API](#api) gives the same colors as JSON.

It works on phones, with a keyboard, and in light and dark mode. There is no
account, and your palette stays in your browser unless you share it.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/palette-dark.png">
  <img src="docs/palette-light.png" alt="The page My palette: five colors with their roles, and the website and phone app of a swimming pool drawn with them">
</picture>

## API

Every color as JSON, for free, without a key or an account. The
[page of the API](https://framehex.pages.dev/api) lists its fields and lets you
try it.

```js
const response = await fetch("https://framehex.pages.dev/api/v1/closest?hex=3b82f6");
const { closest } = await response.json();
const color = closest.find(({ framework }) => framework === "tailwind");

console.log(color.name, color.hex); // Blue 500 #2b7fff
```

| Address, after `https://framehex.pages.dev/api/v1/` | Answer |
| --- | --- |
| [`closest?hex=3b82f6`](https://framehex.pages.dev/api/v1/closest?hex=3b82f6) | The closest color of every framework to a HEX code |
| [`colors/tailwind-blue-500.json`](https://framehex.pages.dev/api/v1/colors/tailwind-blue-500.json) | One color in every format, with its contrast and its closest color in the other frameworks |
| [`palette?framework=tailwind`](https://framehex.pages.dev/api/v1/palette?framework=tailwind) | Five colors that go together, each with a role. They are new each time |
| [`palette?hex=3b82f6`](https://framehex.pages.dev/api/v1/palette?hex=3b82f6) | The same around your own color, which stays the main one |
| [`palette?colors=open-red-5,fff`](https://framehex.pages.dev/api/v1/palette?colors=open-red-5,fff) | Which of your colors are readable together, and the shade that fixes the others |
| [`colors.json`](https://framehex.pages.dev/api/v1/colors.json) | Every color |
| [`frameworks.json`](https://framehex.pages.dev/api/v1/frameworks.json) | Every framework |
| [`frameworks/tailwind.json`](https://framehex.pages.dev/api/v1/frameworks/tailwind.json) | The colors of one framework |

Add `format` to a palette to get code in place of JSON: `css`, `tailwind`,
`tailwind3` or `scss`.

`closest` and `palette` answer 100,000 requests a day together, for all their
users. The other addresses are files without a limit.

## The palettes

The colors come from the official npm package of each framework.

| Framework | Package |
| --- | --- |
| [Tailwind CSS](https://tailwindcss.com/docs/colors) | `tailwindcss` |
| [Material UI](https://mui.com/material-ui/customization/color/) | `@mui/material` |
| [Angular Material](https://material.angular.dev/guide/theming) | `@angular/material` |
| [Chakra UI](https://www.chakra-ui.com/docs/theming/colors) | `@chakra-ui/react` |
| [Radix UI](https://www.radix-ui.com/colors) | `@radix-ui/colors` |
| [PrimeReact](https://primereact.dev/docs/styled/guides/theming/styled) | `@primeuix/themes` |
| [Open Color](https://yeun.github.io/open-color/) | `open-color` |
| [React Spectrum](https://react-spectrum.adobe.com/style-macro) | `@adobe/spectrum-tokens` |
| [Ant Design](https://ant.design/docs/spec/colors) | `@ant-design/colors` |
| [Bootstrap](https://getbootstrap.com/docs/5.3/customize/color/) | `bootstrap` |
| [IBM Carbon](https://www.carbondesignsystem.com/building-blocks/foundations/color/overview) | `@carbon/colors` |
| [GitHub Primer](https://primer.style/product/getting-started/foundations/color-usage/) | `@primer/primitives` |
| [Mantine](https://mantine.dev/theming/colors/) | `@mantine/core` |
| [Tocas UI](https://tocas-ui.com/5.0/en-us/colors.html) | `tocas` |
| [USWDS](https://designsystem.digital.gov/design-tokens/color/system-tokens/) | `@uswds/uswds` |

Two details:

- Tailwind CSS defines its colors in OKLCH. Their HEX codes here are the sRGB
  equivalents.
- Ant Design's grays are not in its package, so they come from its documentation.

The closest colors are found in [OKLab](https://bottosson.github.io/posts/oklab/),
a color space in which distances match what the eye sees.

FrameHex is not affiliated with these projects. Their names and palettes belong to
their authors.

## Development

You need Node.js 22.22.2 or later.

```sh
npm install
npm run dev      # http://localhost:8080
```

| Command | What it does |
| --- | --- |
| `npm test` | Runs the tests |
| `npm run lint` | Checks the code |
| `npm run typecheck` | Checks the types |
| `npm run build` | Builds the site in `dist/` |
| `npm run preview` | Serves the built site |
| `npm run palettes:update` | Updates the palettes |

The site is made with React, TypeScript, Vite and Tailwind CSS. It has no server:
only two addresses of the API run code for each request, on Cloudflare.

| Folder | Contents |
| --- | --- |
| `src/components/` | The wall, the lists, the color panel and the other parts of the page |
| `src/components/palette/` | The page of the palette: its colors, the examples and the images |
| `src/components/api/` | The live examples on the page of the API |
| `src/hooks/` | The state kept in the address, and the saved palette |
| `src/lib/` | Color conversions, sorting, matching, the palette generator, export and the answers of the API |
| `src/data/` | The palettes and the list of frameworks |
| `functions/` | The addresses of the API that run on Cloudflare |
| `scripts/` | The script that updates the palettes, and the step of the build that writes the files of the API |

### Update the palettes

`npm run palettes:update` downloads the latest package of every framework,
rewrites `src/data/frameworks/*.ts` and prints what changed. It only reads the
packages as text and runs none of their code. Review the changes and run the
tests before you commit.

To add a framework, follow the steps in the
[contribution guide](CONTRIBUTING.md#add-a-framework).

## Deployment

Every push to `main` tests and builds the site, then publishes it to
[Cloudflare Pages](https://pages.cloudflare.com/), with
`.github/workflows/pages.yml`. This needs two secrets in the repository
(Settings, Secrets and variables, Actions):

- `CLOUDFLARE_API_TOKEN`: a token with the permission Account, Cloudflare Pages,
  Edit
- `CLOUDFLARE_ACCOUNT_ID`: the ID of the Cloudflare account

The site is static files, so any other host works too, except for the addresses
`closest` and `palette` of the API, which need Cloudflare Pages:

- Set `VITE_SITE_URL` to the full address of the site, without a slash at the
  end. Search engines and link previews need it.
- Set `BASE_PATH` when you build if the site is in a folder, such as `/framehex`.
- Return `404.html` for unknown addresses. The build creates it.

The first address of the site, on GitHub Pages, sends visitors to the new one.
The page that does it is `.github/pages/index.html`.

## Help the project

- Is a color wrong, or a framework missing?
  [Open an issue](https://github.com/HabibSay/framehex/issues/new/choose).
- Do you want to change something yourself? Read the
  [contribution guide](CONTRIBUTING.md).
- Do you find FrameHex useful? Star the repository, so that others can find it.
- Do you want to support its development?
  [Become a sponsor](https://github.com/sponsors/HabibSay).

## License

The code of FrameHex is under the [MIT license](LICENSE). The palettes stay under
the licenses of the projects they come from.
