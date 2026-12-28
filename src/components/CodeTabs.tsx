import { useState } from "react";
import CopyButton from "@/components/CopyButton";
import SectionTitle from "@/components/SectionTitle";

interface CodeTabsProps {
  title: string;
  /** What the versions of the code are: formats, languages */
  tabsLabel: string;
  tabs: { id: string; label: string; code: string }[];
}

/** The same code in several versions, one at a time */
const CodeTabs = ({ title, tabsLabel, tabs }: CodeTabsProps) => {
  const [chosenId, setChosenId] = useState(tabs[0].id);
  const { code } = tabs.find(({ id }) => id === chosenId);

  return (
    <section aria-label={title} className="flex flex-col gap-3.5">
      <SectionTitle title={title}>
        <div role="group" aria-label={tabsLabel} className="flex flex-wrap gap-0.5 max-desk:-ml-[7px]">
          {tabs.map(({ id, label }) => (
            <button
              key={id}
              type="button"
              translate="no"
              aria-pressed={chosenId === id}
              onClick={() => setChosenId(id)}
              className={`min-h-11 rounded-md px-[7px] font-semibold desk:px-3 ${chosenId === id ? "bg-ink text-ground" : ""}`}
            >
              {label}
            </button>
          ))}
        </div>
      </SectionTitle>
      <div className="flex flex-col items-start gap-4 bg-field p-5">
        <pre
          translate="no"
          tabIndex={0}
          aria-label="Code"
          className="w-full overflow-x-auto font-mono text-sm leading-[1.6] [scrollbar-width:thin]"
        >
          {code}
        </pre>
        <CopyButton key={chosenId} text={code} label="Copy the code" className="button min-w-28 bg-ink text-field">
          {(isCopied) => (isCopied ? "Copied" : "Copy")}
        </CopyButton>
      </div>
    </section>
  );
};

export default CodeTabs;
