
export type LayoutVariant = "obecny" | "wczesniejszy" | "nastepny" | "nastepny-z-boksami";
export type LayoutPreference = { value: LayoutVariant; fullWidth: boolean };
type PreferenceStorage = Pick<Storage, "getItem" | "setItem">;
const layoutKey = "trading-lab-layout";
const widthKey = "trading-lab-workspace-width";
export const layoutValue = (v: unknown): v is LayoutVariant =>
  v === "obecny" || v === "wczesniejszy" || v === "nastepny" || v === "nastepny-z-boksami";
export function readLayoutVariant(search: string, preference?: LayoutVariant): LayoutVariant {
  const value = new URLSearchParams(search).get("uklad");
  return layoutValue(value) ? value : (preference ?? "wczesniejszy");
}

export const isEdgeLayout = (layout: LayoutVariant | undefined) =>
  layout === "nastepny" || layout === "nastepny-z-boksami";

export const layoutForViewport = (layout: LayoutVariant, phone: boolean): LayoutVariant =>
  layout === "nastepny-z-boksami" && !phone ? "nastepny" : layout;

export function layoutVariantUrl(href: string, variant: LayoutVariant): URL {
  const url = new URL(href);
  url.searchParams.set("uklad", variant);
  return url;
}

export function readFullWidth(search: string, preference?: boolean): boolean {
  const value = new URLSearchParams(search).get("szerokosc");
  return value === "pelna" ? true : value === "marginesy" ? false : (preference ?? true);
}

export function layoutWidthUrl(href: string, fullWidth: boolean): URL {
  const url = new URL(href);
  // Absence means no width choice; explicit compact must survive a fresh load.
  url.searchParams.set("szerokosc", fullWidth ? "pelna" : "marginesy");
  return url;
}

export function rememberLayout(storage: PreferenceStorage | undefined, patch: Partial<LayoutPreference>) {
  try {
    if (layoutValue(patch.value)) storage?.setItem(layoutKey, patch.value);
    if (typeof patch.fullWidth === "boolean")
      storage?.setItem(widthKey, patch.fullWidth ? "pelna" : "marginesy");
  } catch {}
}

export function resolveLayout(search: string, storage?: PreferenceStorage): LayoutPreference {
  let value: LayoutVariant | undefined, fullWidth: boolean | undefined;
  try {
    const stored = storage?.getItem(layoutKey),
      width = storage?.getItem(widthKey);
    if (layoutValue(stored)) value = stored;
    if (width === "pelna" || width === "marginesy") fullWidth = width === "pelna";
  } catch {}
  return { value: readLayoutVariant(search, value), fullWidth: readFullWidth(search, fullWidth) };
}
