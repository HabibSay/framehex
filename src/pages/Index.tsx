import { useMemo } from "react";
import Browse from "@/components/Browse";
import ColorPanel from "@/components/ColorPanel";
import Compare from "@/components/Compare";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import PaletteTray from "@/components/PaletteTray";
import { useColorBank } from "@/hooks/useColorBank";
import { usePalette } from "@/hooks/usePalette";
import { findMatches } from "@/lib/bank";

const Index = () => {
  const state = useColorBank();
  const { palette, has, toggle, clear } = usePalette();
  const { selected, view, select } = state;
  const matches = useMemo(() => findMatches(selected), [selected]);

  return (
    // The palette and the phone panel share cells with the main column, so they can stick over it
    <div className="grid min-h-screen grid-cols-[minmax(0,1fr)] grid-rows-[1fr_auto] desk:grid-cols-[minmax(0,1fr)_clamp(340px,28vw,400px)] desk:grid-rows-[1fr]">
      <main className="col-start-1 row-start-1 flex min-w-0 flex-col gap-5 px-4 pb-7 pt-4 desk:px-8 desk:pb-28 desk:pt-6">
        <Header
          color={selected.hex}
          view={view}
          onViewChange={state.setView}
          query={state.query}
          onQueryChange={state.setQuery}
        />
        {view === "browse" ? (
          <Browse state={state} />
        ) : (
          <Compare selected={selected} matches={matches} onSelect={select} />
        )}
        <Footer />
      </main>
      <ColorPanel
        color={selected}
        matches={matches}
        view={view}
        isInPalette={has(selected)}
        onTogglePalette={() => toggle(selected)}
        onSelect={select}
        onCompare={() => state.setView("compare")}
      />
      <PaletteTray palette={palette} onSelect={select} onRemove={toggle} onClear={clear} />
    </div>
  );
};

export default Index;
