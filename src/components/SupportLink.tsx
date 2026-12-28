import { SUPPORT_URL } from "@/data/links";

const SupportLink = () =>
  SUPPORT_URL && (
    <p className="flex flex-wrap items-center gap-x-3 text-sm">
      FrameHex is free.
      <a href={SUPPORT_URL} className="inline-flex min-h-11 items-center font-semibold underline underline-offset-[3px]">
        Support it
      </a>
    </p>
  );

export default SupportLink;
