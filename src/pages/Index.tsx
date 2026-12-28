import { lazy, Suspense, useMemo } from "react";
import Browse from "@/components/Browse";
import ColorPanel from "@/components/ColorPanel";
import Compare from "@/components/Compare";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import PaletteTray from "@/components/PaletteTray";
import { HOME_TITLE } from "@/data/pages";
import { useColorBank } from "@/hooks/useColorBank";
import { usePageTitle } from "@/hooks/usePageTitle";
import { usePalette } from "@/hooks/usePalette";
import { findMatches, type BankColor } from "@/lib/bank";
import { generatePalette } from "@/lib/generate";
import { loadOrReload } from "@/lib/loadOrReload";

// Its drawings are only loaded by those who open it
const MyPalette = lazy(() => loadOrReload(() => import("@/components/palette/MyPalette")));

const joinIds = (colors: BankColor[]) => colors.map(({ id }) => id).join();

const Index = () => {
  usePageTitle(HOME_TITLE);
  const state = useColorBank();
  const { palette, arranged, has, toggle, clear, replace } = usePalette();
  const { selected, view, select, linkedColors } = state;
  // The palette of a link stays apart, so that opening one never erases the palette of the visitor
  const isSaved = linkedColors.length === 0 || joinIds(linkedColors) === joinIds(arranged);
  const isPalette = view === "palette";
  const matches = useMemo(() => findMatches(selected), [selected]);

  return (
    // The palette and the phone panel share cells with the main column, so they can stick over it
    <div
      className={`grid min-h-screen grid-cols-[minmax(0,1fr)] ${
        isPalette
          ? ""
          : "grid-rows-[1fr_auto] desk:grid-cols-[minmax(0,1fr)_clamp(340px,28vw,400px)] desk:grid-rows-[1fr]"
      }`}
    >
      <main
        className={`col-start-1 row-start-1 flex min-w-0 flex-col gap-5 px-4 pb-7 pt-4 desk:px-8 desk:pt-6 ${
          isPalette ? "" : "desk:pb-28"
        }`}
      >
        <Header
          color={selected.hex}
          view={view}
          onViewChange={state.setView}
          query={state.query}
          onQueryChange={state.setQuery}
        />
        {view === "browse" && <Browse state={state} />}
        {view === "compare" && <Compare selected={selected} matches={matches} onSelect={select} />}
        {isPalette && (
          <Suspense>
            <MyPalette
              colors={isSaved ? arranged : linkedColors}
              isSaved={isSaved}
              hasOwnPalette={palette.length > 0}
              onChange={(colors) => {
                if (isSaved) replace(colors);
                state.setLinkedColors(isSaved ? [] : colors, { replace: true });
              }}
              onGenerate={state.setLinkedColors}
              onKeep={() => {
                replace(linkedColors);
                state.setLinkedColors([], { replace: true });
              }}
              onBrowse={() => state.setView("browse")}
            />
          </Suspense>
        )}
        <Footer />
      </main>
      {!isPalette && (
        <>
          <ColorPanel
            color={selected}
            matches={matches}
            view={view}
            isInPalette={has(selected)}
            onTogglePalette={() => toggle(selected)}
            onSelect={select}
            onCompare={() => state.setView("compare")}
          />
          <PaletteTray
            palette={palette}
            onSelect={select}
            onRemove={toggle}
            onClear={clear}
            onOpen={() => state.setView("palette")}
            onGenerate={() => {
              state.setLinkedColors(generatePalette([], [], "all"));
              window.scrollTo(0, 0);
            }}
          />
        </>
      )}
    </div>
  );
};

export default Index;
