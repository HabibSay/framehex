import { SOURCE_URL, SUPPORT_URL } from "@/data/links";

const linkClass = "inline-flex min-h-11 items-center font-semibold underline underline-offset-[3px]";

const SiteLinks = () => (
  <p className="flex flex-wrap items-center gap-x-4 text-sm">
    Huewall is free to use.
    {SUPPORT_URL && (
      <a href={SUPPORT_URL} className={linkClass}>
        Support it
      </a>
    )}
    <a href={SOURCE_URL} className={linkClass}>
      Source code
    </a>
  </p>
);

export default SiteLinks;
