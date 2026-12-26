import type { ReactNode } from "react";

const PageTitle = ({ children }: { children: ReactNode }) => (
  <h1 className="type-wide text-balance text-3xl font-bold leading-[1.05] tracking-[-0.01em] desk:text-[clamp(32px,2.8vw,40px)]">
    {children}
  </h1>
);

export default PageTitle;
