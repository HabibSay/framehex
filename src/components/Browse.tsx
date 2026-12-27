import FamilyList from "@/components/FamilyList";
import PageTitle from "@/components/PageTitle";
import Wall from "@/components/Wall";
import { frameworks } from "@/data/colors";
import type { useColorBank } from "@/hooks/useColorBank";

const getTitle = ({ colors, framework, query, search }: ReturnType<typeof useColorBank>) => {
  const count = colors.length.toLocaleString("en-US");
  const isAll = framework.id === "all";
  if (search) {
    const noun = colors.length === 1 ? "color" : "colors";
    return `${count} ${noun} matching “${query.trim()}”${isAll ? "" : ` in ${framework.name}`}`;
  }
  return isAll ? `${count} colors from ${frameworks.length - 1} frameworks` : `${count} ${framework.name} colors`;
};

const Browse = ({ state }: { state: ReturnType<typeof useColorBank> }) => (
  <>
    <div className="-mb-3 flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
      <PageTitle>{getTitle(state)}</PageTitle>
      <select
        aria-label="Framework"
        value={state.framework.id}
        onChange={(event) => state.setFramework(event.target.value)}
        className="min-h-11 rounded-md bg-field px-3 text-base font-semibold"
      >
        {frameworks.map(({ id, name }) => (
          <option key={id} value={id} translate={id === "all" ? "yes" : "no"}>
            {id === "all" ? `All ${frameworks.length - 1} frameworks` : name}
          </option>
        ))}
      </select>
    </div>

    {state.colors.length === 0 ? (
      <p className="mt-3 max-w-[46ch] text-lg">
        {`No color matches this name here. ${
          state.framework.id === "all"
            ? "Try a shorter name"
            : `Choose “All ${frameworks.length - 1} frameworks” to search everywhere`
        }, or paste a HEX code to find the closest colors.`}
      </p>
    ) : (
      <>
        <Wall
          colors={state.colors}
          zone={state.zone}
          selected={state.selected}
          onSelect={state.select}
          onZoneChange={state.setZone}
        />
        <FamilyList
          families={state.families}
          totalCount={state.familyCount}
          zone={state.zone}
          framework={state.framework}
          selected={state.selected}
          onSelect={state.selectInList}
          onExpand={state.expandFamilies}
          onShowEveryFamily={state.canShowEveryFamily ? () => state.setZone("") : undefined}
        />
      </>
    )}
  </>
);

export default Browse;
