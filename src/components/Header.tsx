import { Search } from "lucide-react";
import { NavLink, useLocation } from "react-router";
import GithubLink from "@/components/GithubLink";
import Logo from "@/components/Logo";
import ThemeToggle from "@/components/ThemeToggle";
import { API_PAGE } from "@/data/pages";
import { VIEWS, type View } from "@/hooks/useColorBank";

interface HeaderProps {
  /** Missing on the pages that are not a view */
  view?: View;
  onViewChange: (view: View) => void;
  /** The search field needs both */
  query?: string;
  onQueryChange?: (query: string) => void;
}

const getItemClass = (isCurrent: boolean) =>
  `button inline-flex items-center whitespace-nowrap [@container(max-width:349px)]:px-2 ${isCurrent ? "bg-ink text-ground" : ""}`;

/** One row when it is wide enough. If not, the menu and the search go below the logo, then below each other */
const Header = ({ view, onViewChange, query, onQueryChange }: HeaderProps) => {
  const { search, state } = useLocation();

  return (
    <header className="[container-type:inline-size]">
      <div className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-5 gap-y-3 [@container(max-width:899px)]:gap-x-4 [@container(min-width:850px)]:grid-cols-[auto_auto_minmax(0,1fr)_auto]">
        <Logo />
        <nav
          aria-label="Main"
          className="flex gap-1 [@container(max-width:349px)]:gap-0 [@container(max-width:599px)]:col-span-2 [@container(max-width:849px)]:order-2"
        >
          {VIEWS.map(({ id, label }) => (
            <button
              key={id}
              type="button"
              aria-pressed={view === id}
              onClick={() => onViewChange(id)}
              className={getItemClass(view === id)}
            >
              {label}
            </button>
          ))}
          {/* The page of the API takes the choices of the visitor along, to give them back to the views */}
          <NavLink to={API_PAGE.path} state={view ? { search } : state} className={({ isActive }) => getItemClass(isActive)}>
            API
          </NavLink>
        </nav>
        {onQueryChange && (
          <label className="flex min-h-11 w-full min-w-0 items-center gap-2 justify-self-end rounded-md bg-field px-3 focus-within:outline focus-within:outline-[3px] focus-within:outline-offset-2 [@container(max-width:599px)]:col-span-2 [@container(max-width:849px)]:order-3 [@container(min-width:600px)]:max-w-[240px]">
            <Search className="h-5 w-5 shrink-0" />
            <input
              type="text"
              aria-label="Color name or HEX code"
              placeholder="Name or HEX"
              value={query}
              onChange={(event) => onQueryChange(event.target.value)}
              className="h-11 min-w-0 flex-1 text-ellipsis bg-transparent text-base outline-none placeholder:text-ink placeholder:opacity-70"
            />
          </label>
        )}
        <div className="flex items-center justify-self-end [@container(max-width:849px)]:order-1 [@container(min-width:850px)]:col-start-4">
          <GithubLink />
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
};

export default Header;
