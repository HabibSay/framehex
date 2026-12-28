import { useState, type FormEvent } from "react";
import CopyButton from "@/components/CopyButton";
import { getFrameworkName } from "@/data/colors";
import { findClosest, readHex } from "@/lib/api";
import { getContrastColor } from "@/lib/color";

type Answer = ReturnType<typeof findClosest>;

const REFUSED =
  "The API did not answer. Check your connection. If it works, today's free requests are used up: they start again at midnight UTC.";

interface TryApiProps {
  /** Address that all the others start with */
  start: string;
  initialHex: string;
  onAnswer: (hex: string) => void;
}

/** Sends real requests, except for the first example: the page has the same colors as the API */
const TryApi = ({ start, initialHex, onAnswer }: TryApiProps) => {
  const [text, setText] = useState(initialHex.slice(1));
  const [answer, setAnswer] = useState<Answer>(() => findClosest(initialHex));
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState("");
  const address = `${start}closest?hex=${answer.hex.slice(1)}`;
  const ink = getContrastColor(answer.hex);

  const send = async (event: FormEvent) => {
    event.preventDefault();
    const hex = readHex(text);
    setError(hex ? "" : "Type a HEX code of 3 or 6 digits, such as 3b82f6.");
    if (!hex) return;
    setIsSending(true);
    try {
      const response = await fetch(`${start}closest?hex=${hex.slice(1)}`);
      if (!response.ok) throw new Error();
      setAnswer(await response.json());
      onAnswer(hex);
    } catch {
      setError(REFUSED);
    }
    setIsSending(false);
  };

  return (
    <section aria-label="Try it" className="-mx-4 grid grid-cols-[minmax(0,1fr)] desk:-mx-8 desk:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      {/* The color is the frame of its matches: the harder an edge is to see, the closer they are */}
      <div
        className="flex flex-col gap-4 p-4 transition-colors duration-150 motion-reduce:transition-none desk:p-8"
        style={{ backgroundColor: answer.hex, color: ink }}
      >
        <form onSubmit={send} className="flex gap-2">
          <label className="flex h-12 min-w-0 flex-1 items-center rounded-md bg-field px-3.5 font-mono text-base text-ink focus-within:outline focus-within:outline-[3px] focus-within:outline-offset-2">
            <span translate="no" className="shrink-0">
              closest?hex=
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
            className="button min-h-12 min-w-[92px] text-base"
            style={{ backgroundColor: ink, color: ink === "#000000" ? "#ffffff" : "#000000" }}
          >
            {isSending ? "Sending…" : "Send"}
          </button>
        </form>
        <p id="try-error" role="alert" className="text-base font-semibold empty:hidden">
          {error}
        </p>
        <ol aria-label="Closest colors" className="flex flex-col">
          {answer.closest.map(({ id, name, hex, framework, match }) => (
            <li
              key={framework}
              className="flex h-10 items-center gap-2 whitespace-nowrap px-3.5 text-[15px]"
              style={{ backgroundColor: hex, color: getContrastColor(hex) }}
            >
              <strong translate="no">{name}</strong>
              <span translate="no" className="mr-auto min-w-0 truncate">
                {getFrameworkName(framework)}
              </span>
              <span translate="no" className="tabular-nums max-sm:hidden">
                {hex}
              </span>
              <span className="text-right sm:w-[118px]">{match}</span>
            </li>
          ))}
        </ol>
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

export default TryApi;
