import { Github, Linkedin, Mail } from "lucide-react";
import { Link } from "react-router";
import { AUTHOR } from "@/data/author";
import { API_PAGE } from "@/data/pages";

const FIRST_YEAR = 2025;

const linkClass = "inline-flex min-h-11 items-center gap-1.5 font-semibold underline underline-offset-[3px]";
const iconClass = "h-5 w-5 shrink-0";

const Footer = () => {
  const year = new Date().getFullYear();

  return (
    <footer className="mt-auto flex flex-wrap items-center gap-x-5 pt-4 text-base">
      <span className="flex flex-wrap items-center gap-x-1.5">
        © {year > FIRST_YEAR ? `${FIRST_YEAR}–${year}` : FIRST_YEAR} Developed by{" "}
        <a href={AUTHOR.github} className={linkClass}>
          <Github aria-hidden className={iconClass} />
          {AUTHOR.name}
        </a>
      </span>
      <Link to={API_PAGE.path} className={linkClass}>
        API
      </Link>
      {AUTHOR.linkedIn && (
        <a href={AUTHOR.linkedIn} className={linkClass}>
          <Linkedin aria-hidden className={iconClass} />
          LinkedIn
        </a>
      )}
      {AUTHOR.email && (
        <a href={`mailto:${AUTHOR.email}`} className={linkClass}>
          <Mail aria-hidden className={iconClass} />
          {AUTHOR.email}
        </a>
      )}
    </footer>
  );
};

export default Footer;
