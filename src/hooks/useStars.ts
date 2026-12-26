import { useEffect, useState } from "react";
import { REPOSITORY } from "@/data/links";

const STORAGE_KEY = "github-stars";

// Storage can be blocked: the count is then asked for again on the next visit
const readStars = () => {
  try {
    return Number(sessionStorage.getItem(STORAGE_KEY) ?? undefined);
  } catch {
    return NaN;
  }
};

/** Stars of the repository, or 0 while they are unknown. Asked once per visit, GitHub limits anonymous requests. */
export const useStars = () => {
  const [stars, setStars] = useState(readStars);

  useEffect(() => {
    if (!Number.isNaN(readStars())) return;
    const load = async () => {
      const response = await fetch(`https://api.github.com/repos/${REPOSITORY}`);
      if (!response.ok) return;
      const { stargazers_count: count } = await response.json();
      setStars(count);
      sessionStorage.setItem(STORAGE_KEY, String(count));
    };
    // Without an answer the link simply has no count
    load().catch(() => {});
  }, []);

  return stars || 0;
};
