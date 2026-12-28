import { useEffect, useState, type ReactNode } from "react";
import { useNavigate } from "react-router";
import TryApi from "@/components/api/TryApi";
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
import { usePageTitle } from "@/hooks/usePageTitle";

const EXAMPLE = "#3b82f6";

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

const FIELDS: { title: string; fields: [name: string, example: string, meaning: string][] }[] = [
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
];

const linkClass = "font-semibold underline underline-offset-[3px]";
const rowClass = "border-t border-[color-mix(in_srgb,var(--ink)_30%,transparent)] py-2.5";

const Note = ({ title, children }: { title: string; children: ReactNode }) => (
  <div className="flex flex-col gap-1">
    <h3 className="font-semibold">{title}</h3>
    <p>{children}</p>
  </div>
);

const ApiPage = () => {
  const navigate = useNavigate();
  const [hex, setHex] = useState(EXAMPLE);
  const start = `${window.location.origin}${import.meta.env.BASE_URL}${API_PATH}`;

  usePageTitle(API_PAGE.title);
  // The link to this page is at the bottom of the others
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <main className="flex min-h-screen min-w-0 flex-col gap-5 px-4 pb-7 pt-4 desk:px-8 desk:pt-6">
      <Header color={hex} onViewChange={(view) => navigate(view === "browse" ? "/" : `/?view=${view}`)} />
      <div className="flex flex-col gap-1.5 pt-1">
        <PageTitle>Color API</PageTitle>
        <p className="text-balance text-base">
          Use every color of FrameHex in your own code. It is free, and needs no key and no account.
        </p>
      </div>

      <TryApi start={start} initialHex={EXAMPLE} onAnswer={setHex} />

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

        <section aria-label="What you get" className="flex flex-col gap-3.5">
          <SectionTitle title="What you get" />
          {FIELDS.map(({ title, fields }) => (
            <div key={title} className="pb-3">
              <h3 className="pb-2 font-semibold">{title}</h3>
              <dl>
                {fields.map(([name, example, meaning]) => (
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
            </div>
          ))}
        </section>

        <section aria-label="Good to know" className="flex flex-col gap-3.5">
          <SectionTitle title="Good to know" />
          <div className="grid gap-x-12 gap-y-5 desk:grid-cols-2">
            <Note title="One address has a daily limit">
              <code translate="no" className="font-mono text-sm">
                closest
              </code>{" "}
              answers 100,000 requests a day, for all its users together. After that it stops until midnight UTC. Keep the
              answers you already have. The other addresses are files without a limit.
            </Note>
            <Note title="Errors">
              An address or a color that does not exist answers with the status 404. A wrong HEX code answers with 400,
              and an error that says what to change.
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
