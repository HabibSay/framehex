# Web UI Framework Color Bank

Browse, search and copy the official color palettes of 12 web UI frameworks:
Tailwind CSS, Material UI, Chakra UI, Radix UI, PrimeReact, Open Color,
React Spectrum, Ant Design, Bootstrap, IBM Carbon, Mantine and Tocas UI.

## Features

- Copy any color as HEX, RGB, HSL, OKLCH or a CSS variable
- Search by name, or type a HEX code to find the closest colors
- Save favorites in the browser and export them as CSS, Tailwind v4 or JSON
- Card view or compact view, light and dark mode
- Filters are kept in the URL, so any view can be bookmarked or shared

## Development

Requires Node.js 22.22.2 or later.

```sh
npm install
npm run dev      # http://localhost:8080
npm test
npm run lint
npm run build    # static files in dist/
```

The app is a static site. The server must return `index.html` for unknown
addresses so that the "Page not found" page can be shown.

## Updating the palettes

```sh
npm run palettes:update
```

This downloads the latest official npm package of every framework, rewrites
`src/data/frameworks/*.ts` and prints what changed. The packages are only read
as text; none of their code is run. Review the diff and run the tests before
committing.

To add a framework, describe it in `scripts/update-palettes.mjs` and list it in
`src/data/colors.ts`.
