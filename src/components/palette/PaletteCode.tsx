import CodeTabs from "@/components/CodeTabs";
import type { BankColor } from "@/lib/bank";
import { EXPORT_FORMATS, exportPalette } from "@/lib/export";

const PaletteCode = ({ colors }: { colors: BankColor[] }) => (
  <CodeTabs
    title="Copy the code"
    tabsLabel="Format"
    tabs={EXPORT_FORMATS.map(({ id, label }) => ({ id, label, code: exportPalette(colors, id) }))}
  />
);

export default PaletteCode;
