import { useEffect, useState, type ReactNode } from "react";
import { useLocation, useNavigate } from "react-router";
import TryApi, { EXAMPLES, type Example } from "@/components/api/TryApi";
import CodeTabs from "@/components/CodeTabs";
import CopyButton from "@/components/CopyButton";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import PageTitle from "@/components/PageTitle";
import SectionTitle from "@/components/SectionTitle";
import { API_ADDRESSES, API_PATH } from "@/data/api";
import { frameworks } from "@/data/colors";
import { SOURCE_URL } from "@/data/links";
import { API_PAGE } from "@/data/pages";
import type { View } from "@/hooks/useColorBank";
import { usePageTitle } from "@/hooks/usePageTitle";

const getSamples = (start: string) => [
  {
    id: "javascript",
    label: "JavaScript",
    code: `const response = await fetch("${start}closest?hex=3b82f6");
const { closest } = await response.json();
const color = closest.find(({ framework }) => framework === "tailwind");

console.log(color.name, color.hex); // Blue 500 #2b7fff`,
  },
  {
    id: "python",
    label: "Python",
    code: `import requests

response = requests.get("${start}closest", params={"hex": "3b82f6"})
closest = response.json()["closest"]
color = next(color for color in closest if color["framework"] == "tailwind")

print(color["name"], color["hex"])  # Blue 500 #2b7fff`,
  },
  {
    id: "curl",
    label: "cURL",
    code: `curl "${start}closest?hex=3b82f6"`,
  },
];

type Row = [name: string, example: string, meaning: string];

const PALETTE_OPTIONS: Row[] = [
  ["framework", "tailwind", "Takes the colors from one framework. Without it, they come from all of them."],
  ["hex", "3b82f6", "Your own color. It becomes the main one, and the others are chosen to go with it."],
  ["colors", "open-red-5,fff", "Checks 2 to 10 colors of yours instead: ids or HEX codes, in the order of their roles."],
  ["format", "css", "css, tailwind, tailwind3 or scss give code that is ready to paste, in place of JSON."],
];

const FIELDS: { title: string; fields: Row[] }[] = [
  {
    title: "Every color",
    fields: [
      ["id", "tailwind-blue-500", "Unique. It is also the name of the file of the color."],
      ["name", "Blue 500", "The name that the framework gives it."],
      ["hex", "#2b7fff", "Always 6 digits, in lowercase."],
      ["framework", "tailwind", "The id of its framework."],
      ["family", "Blue", "The name without the shade."],
      ["shade", "500", "A string, because some are like A100. It is null for a name without one, like Black."],
      ["theme", "null", "Either light or dark in the frameworks with one palette per theme, null in the others."],
      ["group", "Blue", "Its name on the wall: Red, Orange, Yellow, Green, Teal, Blue, Purple, Pink, Brown or Gray."],
    ],
  },
  {
    title: "Also in the file of a color",
    fields: [
      ["rgb, hsl, oklch", "rgb(43 127 255)", "Ready to paste in CSS."],
      ["contrast.white", "3.76", "WCAG contrast of white text on this color, from 1 to 21."],
      ["contrast.black", "5.58", "The same for black text."],
      ["closest", `${frameworks.length - 2} colors`, "The closest color of every other framework, nearest first."],
    ],
  },
  {
    title: "Also in a closest color",
    fields: [
      ["distance", "0.0193", "The difference in OKLab, a color space that matches what the eye sees."],
      ["match", "Very close", "Same color under 0.002, Very close under 0.02, Close under 0.05, then Visibly different."],
    ],
  },
  {
    title: "In a palette",
    fields: [
      ["colors", "5 colors", "Colors with one more field, their role. For a HEX code of yours, the framework is custom."],
      ["role", "main", "One of background, text, main, accent and detail. It is null after the fifth color."],
      ["pairs", "10 pairs", "Every pair of these colors, the most readable first."],
      ["pairs.colors", "2 ids", "The two colors of the pair."],
      ["pairs.contrast", "9.27", "Their WCAG contrast, from 1 to 21."],
      ["pairs.readable", "true", "Whether text can be read, which takes a contrast of 4.5."],
      ["pairs.fix", "null", "The id to replace, and the shade to use with it. It is null when the pair is readable or no close shade helps."],
      ["link", "https://…", "The palette on FrameHex, on a website and a phone app."],
    ],
  },
];

const linkClass = "font-semibold underline underline-offset-[3px]";
const rowClass = "border-t border-[color-mix(in_srgb,var(--ink)_30%,transparent)] py-2.5";

const Rows = ({ rows }: { rows: Row[] }) => (
  <dl>
    {rows.map(([name, example, meaning]) => (
      <div
        key={name}
        className={`${rowClass} grid grid-cols-[128px_minmax(0,1fr)] gap-x-3 gap-y-1 desk:grid-cols-[180px_240px_minmax(0,1fr)] desk:gap-x-4`}
      >
        <dt translate="no" className="font-mono text-sm font-bold">
          {name}
        </dt>
        <dd translate="no" className="font-mono text-sm">
          {example}
        </dd>
        <dd className="max-desk:col-span-2">{meaning}</dd>
      </div>
    ))}
  </dl>
);

const Note = ({ title, children }: { title: string; children: ReactNode }) => (
  <div className="flex flex-col gap-1">
    <h3 className="font-semibold">{title}</h3>
    <p>{children}</p>
  </div>
);

const ApiPage = () => {
  const navigate = useNavigate();
  const { state } = useLocation();
  const [example, setExample] = useState<Example>("closest");
  const start = `${window.location.origin}${import.meta.env.BASE_URL}${API_PATH}`;

  usePageTitle(API_PAGE.title);
  // The other pages also have a link to this one at their bottom
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const showView = (view: View) => {
    const params = new URLSearchParams(state?.search);
    params.delete("view");
    if (view !== "browse") params.set("view", view);
    if (view !== "palette") params.delete("colors");
    navigate({ pathname: "/", search: params.toString() });
  };

  return (
    <main className="flex min-h-screen min-w-0 flex-col gap-5 px-4 pb-7 pt-4 desk:px-8 desk:pt-6">
      <Header onViewChange={showView} />
      <div className="flex flex-wrap items-end gap-x-6 gap-y-3 pt-1">
        <div className="mr-auto flex min-w-0 flex-col gap-1.5">
          <PageTitle>Color API</PageTitle>
          <p className="text-balance text-base">
            Use every color of FrameHex in your own code. It is free, and needs no key and no account.
          </p>
        </div>
        <div role="group" aria-label="Example" className="flex gap-1">
          {EXAMPLES.map(({ id, label }) => (
            <button
              key={id}
              type="button"
              aria-pressed={example === id}
              onClick={() => setExample(id)}
              className={`button ${example === id ? "bg-ink text-ground" : ""}`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <TryApi example={example} start={start} />

      <div className="flex max-w-[1200px] flex-col gap-9 pt-4">
        <section aria-label="Addresses" className="flex flex-col gap-3.5">
          <SectionTitle title="Addresses" />
          <p>
            They all start with{" "}
            <code translate="no" className="font-mono text-sm font-bold [overflow-wrap:anywhere]">
              {start}
            </code>
          </p>
          <ul>
            {API_ADDRESSES.map(({ path, description }) => (
              <li
                key={path}
                className={`${rowClass} grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 desk:grid-cols-[320px_minmax(0,1fr)_auto]`}
              >
                <a
                  href={`${start}${path}`}
                  translate="no"
                  className="flex min-h-11 items-center justify-self-start whitespace-nowrap font-mono text-sm font-bold underline underline-offset-[3px] max-desk:col-span-2"
                >
                  {path}
                </a>
                <p>{description}</p>
                <CopyButton
                  text={`${start}${path}`}
                  label={`Copy the address of ${path}`}
                  className="button min-w-[84px] border border-ink"
                >
                  {(isCopied) => (isCopied ? "Copied" : "Copy")}
                </CopyButton>
              </li>
            ))}
          </ul>
        </section>

        <CodeTabs title="Use it in your code" tabsLabel="Language" tabs={getSamples(start)} />

        <section aria-label="Options of a palette" className="flex flex-col gap-3.5">
          <SectionTitle title="Options of a palette" />
          <Rows rows={PALETTE_OPTIONS} />
        </section>

        <section aria-label="What you get" className="flex flex-col gap-3.5">
          <SectionTitle title="What you get" />
          {FIELDS.map(({ title, fields }) => (
            <div key={title} className="pb-3">
              <h3 className="pb-2 font-semibold">{title}</h3>
              <Rows rows={fields} />
            </div>
          ))}
        </section>

        <section aria-label="Good to know" className="flex flex-col gap-3.5">
          <SectionTitle title="Good to know" />
          <div className="grid gap-x-12 gap-y-5 desk:grid-cols-2">
            <Note title="Two addresses have a daily limit">
              <code translate="no" className="font-mono text-sm">
                closest
              </code>{" "}
              and{" "}
              <code translate="no" className="font-mono text-sm">
                palette
              </code>{" "}
              answer 100,000 requests a day together, for all their users. After that they stop until midnight UTC. Keep
              the answers you already have. The other addresses are files without a limit.
            </Note>
            <Note title="Errors">
              An address or a color that does not exist answers with the status 404. A wrong option answers with 400, and
              an error that says what to change.
            </Note>
            <Note title="It works from any website">
              You can call it from a page as well as from a server. Python&apos;s own urllib is refused unless you give it
              a User-Agent.
            </Note>
            <Note title="Your code will keep working">
              The fields on this page stay in v1. New ones may be added. The colors follow the updates of the
              frameworks.
            </Note>
            <Note title="License">
              The palettes stay under the licenses of their projects. FrameHex is open source:{" "}
              <a href={SOURCE_URL} className={linkClass}>
                see the code on GitHub
              </a>
              .
            </Note>
          </div>
        </section>
      </div>
      <Footer />
    </main>
  );
};

export default ApiPage;
