import { useRef, useState } from "react";
import { toast } from "sonner";
import CopyButton from "@/components/CopyButton";
import PaletteImage, { IMAGE_STYLES, type ImageStyle } from "@/components/palette/PaletteImage";
import SectionTitle from "@/components/palette/SectionTitle";
import type { BankColor } from "@/lib/bank";
import { saveImage } from "@/lib/image";

interface PaletteShareProps {
  colors: BankColor[];
  /** The colors that have a role: more would not fit on an image */
  shown: BankColor[];
}

const fieldClass = "h-12 w-full rounded-md bg-field px-3.5";
const buttonClass = "min-h-12 rounded-md px-4 text-base font-semibold";

const PaletteShare = ({ colors, shown }: PaletteShareProps) => {
  const [title, setTitle] = useState("My palette");
  const [style, setStyle] = useState<ImageStyle>("wall");
  const [isSaving, setIsSaving] = useState(false);
  const chosenImage = useRef<HTMLDivElement>(null);
  const link = `${window.location.origin}${import.meta.env.BASE_URL}?view=palette&colors=${colors.map(({ id }) => id).join(",")}`;

  const save = async () => {
    setIsSaving(true);
    try {
      await saveImage(chosenImage.current.querySelector("svg"), title);
    } catch {
      toast.error("Could not create the image", { description: "Try again, or take a screenshot of it." });
    }
    setIsSaving(false);
  };

  return (
    <section aria-label="Share it" className="flex flex-col gap-3.5">
      <SectionTitle title="Share it" />
      <div className="flex flex-col gap-6 desk:grid desk:grid-cols-[300px_minmax(0,1fr)] desk:gap-12">
        <div className="flex flex-col gap-4 max-desk:order-1">
          <label className="flex flex-col gap-1.5">
            <span>Name on the image</span>
            <input
              type="text"
              value={title}
              maxLength={28}
              onChange={(event) => setTitle(event.target.value)}
              className={`${fieldClass} text-lg font-semibold`}
            />
          </label>
          <button type="button" disabled={isSaving} onClick={save} className={`${buttonClass} bg-ink text-ground`}>
            {isSaving ? "Creating the image…" : "Download the image"}
          </button>
          <label className="mt-3 flex flex-col gap-1.5">
            <span>Link to this palette</span>
            <input
              type="text"
              readOnly
              translate="no"
              value={link}
              onFocus={(event) => event.target.select()}
              className={`${fieldClass} text-ellipsis text-base`}
            />
          </label>
          <CopyButton key={link} text={link} label="Copy the link" className={`${buttonClass} border border-ink`}>
            {(isCopied) => (isCopied ? "Copied" : "Copy the link")}
          </CopyButton>
        </div>

        {/* On a phone the images are side by side in a row that scrolls to both edges */}
        <div
          role="group"
          aria-label="Style of the image"
          className="-mx-4 flex snap-x snap-mandatory scroll-px-4 gap-6 overflow-x-auto px-4 py-2 [scrollbar-width:none] desk:mx-0 desk:max-w-[1200px] desk:overflow-visible desk:px-2"
        >
          {IMAGE_STYLES.map(({ id, label }) => {
            const isChosen = id === style;
            return (
              <button
                key={id}
                type="button"
                aria-pressed={isChosen}
                aria-label={`${label} image`}
                onClick={() => setStyle(id)}
                className="shrink-0 basis-[min(82%,340px)] snap-start self-start text-left focus-visible:outline-offset-[10px] desk:min-w-0 desk:flex-1"
              >
                <div
                  ref={isChosen ? chosenImage : undefined}
                  translate="no"
                  className={isChosen ? "bg-white shadow-[0_0_0_4px_#fff,0_0_0_8px_#000]" : ""}
                >
                  <PaletteImage style={id} colors={shown} title={title.trim()} />
                </div>
                <div className="mt-4 font-semibold">{label}</div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default PaletteShare;
