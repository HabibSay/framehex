import { toast } from "sonner";

export const copyToClipboard = async (text: string, label = text) => {
  try {
    await navigator.clipboard.writeText(text);
    toast.success("Copied to clipboard!", { description: label });
  } catch {
    toast.error("Could not copy to the clipboard", {
      description:
        label === text
          ? `Your browser blocked access to the clipboard. Copy ${text} manually.`
          : "Your browser blocked access to the clipboard. Allow it, then try again.",
    });
  }
};
