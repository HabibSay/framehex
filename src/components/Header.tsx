import { Search } from "lucide-react";
import Logo from "@/components/Logo";
import ThemeToggle from "@/components/ThemeToggle";
import type { View } from "@/hooks/useColorBank";

interface HeaderProps {
  /** HEX code of the selected color */
  color: string;
  view: View;
  onViewChange: (view: View) => void;
  query: string;
  onQueryChange: (query: string) => void;
}

const VIEWS: { id: View; label: string }[] = [
  { id: "browse", label: "Browse" },
  { id: "compare", label: "Compare" },
];

const Header = ({ color, view, onViewChange, query, onQueryChange }: HeaderProps) => (
  <header className="flex flex-wrap items-center gap-x-6 gap-y-3">
    <Logo color={color} />
    <nav aria-label="Views" className="flex gap-1 max-[440px]:order-2">
      {VIEWS.map(({ id, label }) => (
        <button
          key={id}
          type="button"
          aria-pressed={view === id}
          onClick={() => onViewChange(id)}
          className={`button ${view === id ? "bg-ink text-ground" : ""}`}
        >
          {label}
        </button>
      ))}
    </nav>
    <label className="flex min-h-11 min-w-0 flex-[1_1_240px] items-center gap-2.5 rounded-md bg-field px-3.5 focus-within:outline focus-within:outline-[3px] focus-within:outline-offset-2 max-md:order-3 max-md:basis-full desk:max-[1100px]:order-3 desk:max-[1100px]:basis-full">
      <Search className="h-5 w-5 shrink-0" />
      <input
        type="text"
        aria-label="Color name or HEX code"
        placeholder="Color name or HEX code"
        value={query}
        onChange={(event) => onQueryChange(event.target.value)}
        className="h-11 min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-ink placeholder:opacity-70"
      />
    </label>
    <ThemeToggle />
  </header>
);

export default Header;
