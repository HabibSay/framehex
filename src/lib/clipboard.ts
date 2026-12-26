import { toast } from "sonner";

/** Returns whether it worked. A refusal also explains what to do; `text` is shown if it is short enough to copy by hand */
export const copyToClipboard = async (text: string) => {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    toast.error("Could not copy to the clipboard", {
      description: text.includes("\n")
        ? "Your browser blocked access to the clipboard. Allow it, then try again."
        : `Your browser blocked access to the clipboard. Copy ${text} manually.`,
    });
    return false;
  }
};
