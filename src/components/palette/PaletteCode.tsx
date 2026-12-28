import { useState } from "react";
import CopyButton from "@/components/CopyButton";
import SectionTitle from "@/components/palette/SectionTitle";
import type { BankColor } from "@/lib/bank";
import { EXPORT_FORMATS, exportPalette, type ExportFormat } from "@/lib/export";

const PaletteCode = ({ colors }: { colors: BankColor[] }) => {
  const [format, setFormat] = useState<ExportFormat>("css");
  const code = exportPalette(colors, format);

  return (
    <section aria-label="Copy the code" className="flex flex-col gap-3.5">
      <SectionTitle title="Copy the code">
        <div role="group" aria-label="Format" className="flex flex-wrap gap-0.5 max-desk:-ml-[7px]">
          {EXPORT_FORMATS.map(({ id, label }) => (
            <button
              key={id}
              type="button"
              translate="no"
              aria-pressed={format === id}
              onClick={() => setFormat(id)}
              className={`min-h-11 rounded-md px-[7px] font-semibold desk:px-3 ${format === id ? "bg-ink text-ground" : ""}`}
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
        <CopyButton key={format} text={code} label="Copy the code" className="button min-w-28 bg-ink text-field">
          {(isCopied) => (isCopied ? "Copied" : "Copy")}
        </CopyButton>
      </div>
    </section>
  );
};

export default PaletteCode;
