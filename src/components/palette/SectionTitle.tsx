import type { ReactNode } from "react";

/** The title of a part of the page, and what belongs on the same line */
const SectionTitle = ({ title, children }: { title: string; children?: ReactNode }) => (
  <div className="flex min-h-11 flex-wrap items-center gap-x-5 gap-y-2">
    <h2 className="type-wide mr-auto text-[17px] font-bold">{title}</h2>
    {children}
  </div>
);

export default SectionTitle;
