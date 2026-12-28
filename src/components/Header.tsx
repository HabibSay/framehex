import { Search } from "lucide-react";
import GithubLink from "@/components/GithubLink";
import Logo from "@/components/Logo";
import ThemeToggle from "@/components/ThemeToggle";
import { VIEWS, type View } from "@/hooks/useColorBank";

interface HeaderProps {
  /** HEX code of the selected color */
  color: string;
  /** Missing on the pages that are not a view */
  view?: View;
  onViewChange: (view: View) => void;
  /** The search field needs both */
  query?: string;
  onQueryChange?: (query: string) => void;
}

const Header = ({ color, view, onViewChange, query, onQueryChange }: HeaderProps) => (
  <header className="[container-type:inline-size]">
    <div className="flex flex-wrap items-center gap-x-5 gap-y-3 [@container(max-width:700px)]:gap-x-4">
      <Logo color={color} />
      <nav aria-label="Views" className="flex gap-1 [@container(max-width:619px)]:order-2 [@container(max-width:619px)]:basis-full">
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
      {onQueryChange && (
        <label className="flex min-h-11 min-w-0 flex-[1_1_240px] items-center gap-2.5 rounded-md bg-field px-3.5 focus-within:outline focus-within:outline-[3px] focus-within:outline-offset-2 [@container(max-width:918px)]:order-3 [@container(max-width:918px)]:basis-full">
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
      )}
      <div className="ml-auto flex items-center">
        <GithubLink />
        <ThemeToggle />
      </div>
    </div>
  </header>
);

export default Header;
