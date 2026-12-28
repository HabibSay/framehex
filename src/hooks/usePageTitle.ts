import { useEffect } from "react";

export const usePageTitle = (title: string) => useEffect(() => void (document.title = title), [title]);
