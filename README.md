# Huewall

https://habibsay.github.io/huewall/

Browse, search and copy the official color palettes of 15 web UI frameworks:
Tailwind CSS, Material UI, Angular Material, Chakra UI, Radix UI, PrimeReact,
Open Color, React Spectrum, Ant Design, Bootstrap, IBM Carbon, GitHub Primer,
Mantine, Tocas UI and USWDS.

## Features

- A wall of every color, sorted by everyday names: click a name, a shade or any
  tile, or move with the arrow keys
- Copy any color as HEX, RGB, HSL, OKLCH or a CSS variable, and check its
  contrast with white and black text
- Search by name, or type a HEX code to find the closest colors
- Compare a color with its closest match in every framework
- Save a palette in the browser and export it as CSS, Tailwind v4 or JSON
- Light and dark mode
- The view and the selected color are kept in the URL, so they can be bookmarked
  or shared

## Development

Requires Node.js 22.22.2 or later.

```sh
npm install
npm run dev      # http://localhost:8080
npm test
npm run lint
npm run build    # static files in dist/
```

## Deployment

`.github/workflows/pages.yml` tests, builds and publishes the site to GitHub
Pages on every push to `main`. It needs one setting in the repository: Settings,
Pages, Source, "GitHub Actions".

The app is a static site, so any other host works too:

- `BASE_PATH` is the folder the site is in, such as `/huewall`.
  Leave it out at the root of a domain.
- `VITE_SITE_URL` is the full address of the site, without a slash at the end.
  Link previews need it to find their image.
- The server must return `index.html` for unknown addresses, so that the "Page
  not found" page can be shown.

## Updating the palettes

```sh
npm run palettes:update
```

This downloads the latest official npm package of every framework, rewrites
`src/data/frameworks/*.ts` and prints what changed. The packages are only read
as text; none of their code is run. Review the diff and run the tests before
committing.

To add a framework, describe it in `scripts/update-palettes.mjs` and list it in
`src/data/colors.ts`. Its families find their place on the wall by themselves,
from their name or their hue (`getZone` in `src/lib/bank.ts`).
