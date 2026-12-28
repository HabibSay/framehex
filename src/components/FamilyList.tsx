import ShadeStrip from "@/components/ShadeStrip";
import { getFrameworkName, type Framework } from "@/data/colors";
import type { BankColor, Family, Zone } from "@/lib/bank";

interface FamilyListProps {
  families: Family[];
  totalCount: number;
  zone?: Zone;
  framework: Framework;
  selected: BankColor;
  onSelect: (color: BankColor) => void;
  onExpand: () => void;
  /** Only when a zone hides other results */
  onShowEveryFamily?: () => void;
}

const FamilyList = ({
  families,
  totalCount,
  zone,
  framework,
  selected,
  onSelect,
  onExpand,
  onShowEveryFamily,
}: FamilyListProps) => {
  const isSingleFramework = framework.id !== "all";

  return (
    <section aria-label="Shades" className="flex flex-col gap-3 desk:gap-[3px]">
      <div className="flex min-h-11 flex-wrap items-center gap-x-5">
        <h2 className="type-wide text-2xl font-bold">
          {`${zone ? `${zone}, ` : ""}${totalCount} ${totalCount === 1 ? "family" : "families"}`}
        </h2>
        {onShowEveryFamily && (
          <button type="button" onClick={onShowEveryFamily} className="min-h-11 underline underline-offset-[3px]">
            Show every family
          </button>
        )}
        {framework.sourceUrl && (
          <a
            href={framework.sourceUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="underline underline-offset-[3px]"
          >
            Official documentation
          </a>
        )}
      </div>

      {families.map((family) => (
        <div key={family.id} className="flex flex-col gap-0.5 desk:flex-row desk:items-center desk:gap-3">
          <h3 translate="no" className={`font-bold ${isSingleFramework ? "desk:w-[140px]" : "desk:w-[214px]"} desk:shrink-0`}>
            {family.name}{" "}
            {!isSingleFramework && <span className="type-narrow font-normal">{getFrameworkName(family.framework)}</span>}
          </h3>
          <ShadeStrip family={family} markedId={selected.id} onSelect={onSelect} className="h-11 desk:h-9" />
        </div>
      ))}

      {families.length < totalCount && (
        <button type="button" onClick={onExpand} className="button mt-3 self-start border border-ink">
          {`Show all ${totalCount} families`}
        </button>
      )}
    </section>
  );
};

export default FamilyList;
