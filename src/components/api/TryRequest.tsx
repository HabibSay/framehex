import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import CopyButton from "@/components/CopyButton";
import { getContrastColor } from "@/lib/color";

const REFUSED =
  "The API did not answer. Check your connection. If it works, today's free requests are used up: they start again at midnight UTC.";

interface TryRequestProps<Answer> {
  /** Address that all the others start with */
  start: string;
  /** The part of the address before what the visitor types, such as "closest?hex=" */
  prefix: string;
  initialText: string;
  /** Shown before the first request, so that opening the page sends none */
  initialAnswer: Answer;
  /** The rest of the address, or nothing when the text is not a HEX code */
  getPath: (text: string) => string | undefined;
  /** The color around the answer */
  getColor: (answer: Answer) => string;
  onColorChange: (hex: string) => void;
  children: (answer: Answer) => ReactNode;
}

/** Sends real requests, and shows each answer as colors and as JSON */
const TryRequest = <Answer,>({
  start,
  prefix,
  initialText,
  initialAnswer,
  getPath,
  getColor,
  onColorChange,
  children,
}: TryRequestProps<Answer>) => {
  const [text, setText] = useState(initialText);
  const [address, setAddress] = useState(`${start}${getPath(initialText)}`);
  const [answer, setAnswer] = useState(initialAnswer);
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState("");
  const color = getColor(answer);
  const ink = getContrastColor(color);

  useEffect(() => onColorChange(color), [color, onColorChange]);

  const send = async (event: FormEvent) => {
    event.preventDefault();
    const path = getPath(text);
    setError(path ? "" : "Type a HEX code of 3 or 6 digits, such as 3b82f6.");
    if (!path) return;
    setIsSending(true);
    try {
      const response = await fetch(`${start}${path}`);
      if (!response.ok) throw new Error();
      setAnswer(await response.json());
      setAddress(`${start}${path}`);
    } catch {
      setError(REFUSED);
    }
    setIsSending(false);
  };

  return (
    <section
      aria-label="Try it"
      className="-mx-4 grid grid-cols-[minmax(0,1fr)] desk:-mx-8 desk:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]"
    >
      <div
        className="flex flex-col gap-4 p-4 transition-colors duration-150 motion-reduce:transition-none desk:p-8"
        style={{ backgroundColor: color, color: ink }}
      >
        <form onSubmit={send} className="flex gap-2">
          <label className="flex h-12 min-w-0 flex-1 items-center rounded-md bg-field px-3.5 font-mono max-[359px]:px-2 text-base text-ink focus-within:outline focus-within:outline-[3px] focus-within:outline-offset-2">
            <span translate="no" className="shrink-0">
              {prefix}
            </span>
            <input
              type="text"
              aria-label="HEX code"
              aria-describedby="try-error"
              autoComplete="off"
              autoCapitalize="none"
              spellCheck={false}
              value={text}
              onChange={(event) => setText(event.target.value)}
              className="h-12 min-w-0 flex-1 bg-transparent font-bold outline-none"
            />
          </label>
          <button
            type="submit"
            disabled={isSending}
            className="button min-h-12 min-w-[92px] text-base max-[359px]:min-w-[84px]"
            style={{ backgroundColor: ink, color: ink === "#000000" ? "#ffffff" : "#000000" }}
          >
            {isSending ? "Sending…" : "Send"}
          </button>
        </form>
        <p id="try-error" role="alert" className="text-base font-semibold empty:hidden">
          {error}
        </p>
        {children(answer)}
      </div>
      <div className="flex flex-col bg-field max-desk:h-[360px]">
        {/* Too long for a phone, where the field already shows its end */}
        <div className="flex items-center gap-3 px-6 pt-5 max-desk:hidden">
          <code translate="no" className="mr-auto min-w-0 truncate font-mono text-[13px] font-bold">
            {address.replace(/^https?:\/\//, "")}
          </code>
          <CopyButton key={address} text={address} label="Copy the address" className="button min-w-24 shrink-0 bg-ink text-field">
            {(isCopied) => (isCopied ? "Copied" : "Copy")}
          </CopyButton>
        </div>
        {/* As tall as the colors next to it */}
        <div className="relative min-h-0 flex-1">
          <pre
            translate="no"
            tabIndex={0}
            aria-label="Answer"
            className="absolute inset-0 overflow-auto px-4 py-3 font-mono text-sm leading-[1.6] [scrollbar-width:thin] focus-visible:-outline-offset-[3px] desk:px-6"
          >
            {JSON.stringify(answer, null, 2)}
          </pre>
        </div>
      </div>
    </section>
  );
};

export default TryRequest;
