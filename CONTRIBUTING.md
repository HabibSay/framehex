# Contributing to FrameHex

You can help without writing code: report a wrong color, or suggest a framework.
If you want to change the site itself, this page takes you from the clone to the
pull request. English and French are both fine.

## Report a problem

[Open an issue](https://github.com/HabibSay/framehex/issues/new/choose) and pick
the form that fits. For a problem with a color or a page, include the address of
the page: it holds the color and the view you were looking at.

If you find a security problem, do not open an issue. Write to the email address
at the bottom of the [site](https://framehex.pages.dev/) instead.

## Choose something to work on

You can send a pull request right away for a wrong color, a bug or a typo. Open
an issue first for a new framework, a new feature or a change to the design, so
that we agree on it before you spend time on it.

Issues labeled
[`good first issue`](https://github.com/HabibSay/framehex/issues?q=is%3Aissue+is%3Aopen+label%3A%22good+first+issue%22)
are a good place to start. Leave a comment to say that you are working on one.

## Set up the project

You need Git and Node.js 22.22.2 or later.

1. [Fork the repository](https://github.com/HabibSay/framehex/fork), then clone
   your fork.
2. Start the site:

   ```sh
   npm install
   npm run dev      # http://localhost:8080
   ```

3. Create a branch for your change:

   ```sh
   git switch -c my-change
   ```

The [README](README.md#development) lists the commands and what each folder
contains.

## Fix a wrong color

Do not edit the files in `src/data/frameworks/`: a script writes them from the
npm package of each framework, and your change would be lost at the next update.

1. Run `npm run palettes:update`. If the framework has changed its colors since
   the last update, this is the whole fix.
2. If the color is still wrong, correct how the package is read in
   `scripts/update-palettes.mjs`, then run the command again.
3. Add the right value to the test "knows the official value of" in
   `src/data/colors.test.ts`.

## Add a framework

FrameHex takes frameworks that publish their colors in an npm package, under a
license that allows reuse.

1. Add an entry to `FRAMEWORKS` in `scripts/update-palettes.mjs`. Its key is the
   id of the framework. `extract` finds the colors in the files of the package,
   and returns one `shade(family, step, value)` for each. For a package that lists
   its colors as CSS variables, it can be this short:

   ```js
   example: {
     package: "example-ui",
     note: " (colors.css)",
     extract: ({ read }) =>
       [...read("colors.css").matchAll(/--([a-z]+)-(\d+): (#[0-9a-f]{6});/g)].map(
         ([, family, step, value]) => shade(family, step, value)
       ),
   },
   ```

   Read the package as text. The script must never run code from it.

2. Run `npm run palettes:update`. It creates `src/data/frameworks/example.ts`,
   and may also update other frameworks. Leave those updates out of your pull
   request:

   ```sh
   git restore src/data/frameworks
   ```

3. In `src/data/colors.ts`, import `exampleColors`, add it to `colors`, and add
   the framework to `frameworks` with a link to the page that documents its
   colors.
4. Compare a few colors with that page, and add two or three of them to the test
   "knows the official value of" in `src/data/colors.test.ts`.
5. In `README.md`, add the framework to the table and correct the number of
   frameworks at the top. In `index.html`, add its name to the text inside
   `<noscript>`.

Open the site and look for the new colors on the wall. They are sorted by family
name, or by hue when the name says nothing ("Primary", "Slate").

## Change the site

- Try your change on a phone-sized screen, with the keyboard only, and in light
  and dark mode.
- Add a test when you fix a bug or add a feature. Tests sit next to the file they
  check, as `*.test.ts` or `*.test.tsx`.
- Ask in an issue before you add a dependency.
- Other people's programs read the answers of the API (`src/lib/api.ts`). You can add
  a field, but not rename or remove one.
- Everything on the page is in English.

## Send your pull request

Run the same checks as GitHub:

```sh
npm run lint
npm run typecheck
npm test
npm run build
```

Then push your branch and open a pull request against `main`. Keep it to one
subject, say what changes for visitors, and add a screenshot if the page looks
different.

The checks also run on the pull request. If it is your first one here, they may
wait until a maintainer allows them. Once it is merged, the site updates by
itself.

By contributing, you agree that your work is published under the
[MIT license](LICENSE) of the project.

## Be kind

Assume good intentions, and comment on the work, never on the person. Insults and
harassment are not accepted here, and such comments are removed.
