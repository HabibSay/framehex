import { useMemo, useState } from "react";
import { useSearchParams } from "react-router";
import { frameworks } from "@/data/colors";
import { bank, createCustomColor, findColor, ZONES, type BankColor, type Family, type Zone } from "@/lib/bank";
import { parseHex } from "@/lib/color";

const DEFAULT_COLOR = "tailwind-blue-500";
const MAX_FAMILIES = 30;
const MAX_LINKED_COLORS = 30;

export const VIEWS = [
  { id: "browse", label: "Browse" },
  { id: "compare", label: "Compare" },
  { id: "palette", label: "My palette" },
] as const;

export type View = (typeof VIEWS)[number]["id"];

export const useColorBank = () => {
  // The URL is the only place this state lives, so any view can be shared or bookmarked
  const [params, setParams] = useSearchParams();

  const query = params.get("q") ?? "";
  const typedHex = parseHex(query);
  // A complete HEX code selects a color, it does not filter the wall
  const search = typedHex ? "" : query.trim().toLowerCase();
  const view: View = VIEWS.find(({ id }) => id === params.get("view"))?.id ?? "browse";
  const framework = frameworks.find(({ id }) => id === params.get("framework")) ?? frameworks[0];
  const isFiltered = framework.id !== "all" || search !== "";

  const colorParam = params.get("color");
  const selected = useMemo(
    () => findColor(colorParam) ?? (typedHex ? createCustomColor(typedHex) : findColor(DEFAULT_COLOR)),
    [colorParam, typedHex]
  );

  /** A palette that came with the address, from a link or from the generator */
  const linkedParam = view === "palette" ? params.get("colors") : null;
  const linkedColors = useMemo(
    () =>
      [...new Set(linkedParam?.split(","))]
        .map((id) => findColor(id))
        .filter(Boolean)
        .slice(0, MAX_LINKED_COLORS),
    [linkedParam]
  );

  const colors = useMemo(
    () =>
      bank.filter(
        (color) =>
          (framework.id === "all" || color.framework === framework.id) &&
          (search.startsWith("#") ? color.hex.startsWith(search) : color.name.toLowerCase().includes(search))
      ),
    [framework.id, search]
  );

  const zoneParam = ZONES.find((name) => name.toLowerCase() === params.get("zone"));
  const chosenZone = colors.some((color) => color.zone === zoneParam) ? zoneParam : undefined;
  // Without any filter, one zone stays open: every family at once would only be noise
  const zone: Zone | undefined = chosenZone ?? (isFiltered ? undefined : selected.zone);

  // A family picked on the wall, or opened from a link, comes first in the list
  const [lead, setLead] = useState<Family | undefined>(() => (colorParam ? selected.family : undefined));

  const families = useMemo(() => {
    const list = [...new Set(colors.filter((color) => !zone || color.zone === zone).map(({ family }) => family))];
    return list.includes(lead) ? [lead, ...list.filter((family) => family !== lead)] : list;
  }, [colors, lead, zone]);

  const listKey = [framework.id, search, zone].join("|");
  const [expandedKey, setExpandedKey] = useState("");

  // An empty value leaves the URL
  const update = (changes: Record<string, string>, { replace = false } = {}) =>
    setParams(
      (current) => {
        const next = new URLSearchParams(current);
        for (const [key, value] of Object.entries(changes)) {
          if (value) next.set(key, value);
          else next.delete(key);
        }
        return next;
      },
      { replace }
    );

  // Selecting and typing replace the history entry, so "back" does not replay every click
  const select = (color: BankColor) =>
    update({ color: color.id, ...(chosenZone && { zone: color.zone.toLowerCase() }) }, { replace: true });

  return {
    view,
    query,
    search,
    framework,
    selected,
    colors,
    linkedColors,
    zone,
    families: expandedKey === listKey ? families : families.slice(0, MAX_FAMILIES),
    familyCount: families.length,
    /** Whether a zone hides part of the current results */
    canShowEveryFamily: !!chosenZone && isFiltered,
    selectInList: select,
    select: (color: BankColor) => {
      setLead(color.family);
      select(color);
    },
    setZone: (value: Zone | "") => {
      setLead(undefined);
      update({ zone: value.toLowerCase() });
    },
    setFramework: (id: string) => {
      setLead(undefined);
      update({ framework: id === "all" ? "" : id, zone: "" });
    },
    setQuery: (value: string) => {
      const hex = parseHex(value);
      setLead(undefined);
      update(
        {
          q: value,
          zone: "",
          ...(hex && { color: createCustomColor(hex).id }),
          // Comparing shows one color, so a name has to be looked up on the wall
          ...(!hex && value.trim() && !value.trim().startsWith("#") && { view: "" }),
          // A palette has no place to show a search
          ...(view === "palette" && value.trim() && { view: "", colors: "" }),
        },
        // "Back" returns to the palette
        { replace: view !== "palette" }
      );
    },
    setView: (value: View) => {
      update({ view: value === "browse" ? "" : value, colors: "" });
      window.scrollTo(0, 0);
    },
    setLinkedColors: (list: BankColor[], options?: { replace: boolean }) =>
      update({ view: "palette", colors: list.map(({ id }) => id).join(",") }, options),
    expandFamilies: () => setExpandedKey(listKey),
  };
};
