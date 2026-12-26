import { useEffect, useState, type CSSProperties, type ReactNode } from "react";
import { copyToClipboard } from "@/lib/clipboard";

interface CopyButtonProps {
  /** What goes to the clipboard */
  text: string;
  label: string;
  className: string;
  style?: CSSProperties;
  children: (isCopied: boolean) => ReactNode;
}

const CopyButton = ({ text, label, className, style, children }: CopyButtonProps) => {
  const [isCopied, setIsCopied] = useState(false);

  useEffect(() => {
    if (!isCopied) return;
    const timer = setTimeout(() => setIsCopied(false), 1600);
    return () => clearTimeout(timer);
  }, [isCopied]);

  return (
    <>
      <button
        type="button"
        aria-label={label}
        onClick={async () => setIsCopied(await copyToClipboard(text))}
        className={className}
        style={style}
      >
        {children(isCopied)}
      </button>
      <span role="status" className="sr-only">
        {isCopied && "Copied"}
      </span>
    </>
  );
};

export default CopyButton;
