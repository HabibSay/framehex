import { Contrast } from "lucide-react";
import { useTheme } from "next-themes";

const ThemeToggle = () => {
  const { resolvedTheme, setTheme } = useTheme();
  const isDark = resolvedTheme === "dark";

  return (
    <button
      type="button"
      aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
      onClick={() => setTheme(isDark ? "light" : "dark")}
      className="grid h-11 w-11 place-items-center rounded-md max-md:ml-auto desk:max-[1100px]:ml-auto"
    >
      <Contrast className="h-6 w-6" />
    </button>
  );
};

export default ThemeToggle;
