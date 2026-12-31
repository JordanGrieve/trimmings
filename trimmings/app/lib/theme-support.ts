/** Where the themes the card knows keep their cart drawer. Horizon 3.2 to 3.5 has it in
 * header-actions; Dawn and Horizon's other versions in cart-drawer. */
export const DRAWER_FILES = [
  "snippets/cart-drawer.liquid",
  "snippets/header-actions.liquid",
];

// What REGISTRY in storefront/trimmings.js looks for on the page, as it appears in the
// theme's own code. The theme's name says nothing: merchants rename themes, others are
// built on Dawn under their own name, and Dawn has had a cart drawer only since 6.0.
// Checked 2026-12-31 against Shopify's published Dawn 1 to 16 and Horizon 2 to 4.5. The
// card itself was tested on Horizon 4.5 and trimmings-test's Dawn-based theme.
const DRAWERS = [
  [/<cart-drawer[\s>]/, /[\s"']drawer__footer[\s"']/], // Dawn
  [/<cart-drawer-component[\s>]/, /[\s"']cart-drawer__items[\s"']/], // Horizon
];

const SETTINGS = "config/settings_data.json";
const SETTINGS_SCHEMA = "config/settings_schema.json";

/** Everything the theme check reads. */
export const THEME_FILES = [...DRAWER_FILES, SETTINGS, SETTINGS_SCHEMA];

/** The Admin API's answer for THEME_FILES. */
export interface ThemeFiles {
  nodes: { filename: string; body: { content?: string } }[];
  userErrors: { filename: string; code: string }[];
}

/** Whether the card knows this theme's cart drawer. Throws if Shopify couldn't give us
 * the files, so "couldn't look" is never shown as "not supported". Only drives a hint
 * in the admin; the card finds the drawer from the page. */
export function hasKnownDrawer(files: ThemeFiles | null): boolean {
  const isDrawer = (f: { filename: string }) =>
    DRAWER_FILES.includes(f.filename);
  const sources =
    files?.nodes.filter(isDrawer).map((n) => n.body.content) ?? [];
  const errors = files?.userErrors.filter(isDrawer) ?? [];
  if (sources.some((s) => DRAWERS.some((d) => d.every((m) => m.test(s ?? "")))))
    return true;
  const missing = errors.filter((u) => u.code === "NOT_FOUND").length;
  const read = sources.filter((s) => s !== undefined).length;
  if (read + missing < DRAWER_FILES.length) {
    const codes = errors.map((u) => u.code).join() || "no content";
    throw new Error(`theme files not read: ${codes}`);
  }
  return false;
}

/**
 * Whether the merchant's theme settings switch its cart drawer off, so the card has no
 * drawer to show in. Dawn and Horizon both call the setting `cart_type` ("Type" under
 * Cart; "Cart type" in Dawn before 15.3) and leave the drawer out of the page unless it
 * is "drawer". Null for any other value than theirs, or no such setting: a theme's own
 * way of doing it, so we can't say. Throws if the settings can't be read.
 */
export function drawerTurnedOff(files: ThemeFiles): boolean | null {
  const content = (name: string) => {
    const text = files.nodes.find((n) => n.filename === name)?.body.content;
    if (text === undefined) throw new Error(`theme file not read: ${name}`);
    return text;
  };
  // Shopify starts the file with a "generated file" comment, which JSON doesn't allow.
  const json = content(SETTINGS).replace(/^\s*\/\*[\s\S]*?\*\//, "");
  let data: {
    current?: string | Record<string, unknown>;
    presets?: Record<string, Record<string, unknown>>;
  };
  try {
    data = JSON.parse(json);
  } catch {
    // JSON.parse quotes the text it choked on, and the merchant's theme settings must
    // not reach our logs.
    throw new Error("theme settings are not valid JSON");
  }
  // `current` is the saved settings, or the name of a preset nobody has changed yet.
  const saved =
    typeof data.current === "string"
      ? data.presets?.[data.current]
      : data.current;
  // A setting never saved has the schema's default. Read as text: schema files may hold
  // comments. The lookahead stops at the next setting, if this one has no default.
  const type =
    saved?.cart_type ??
    /"id"\s*:\s*"cart_type"(?:(?!"id"\s*:)[\s\S])*?"default"\s*:\s*"([^"]*)"/.exec(
      content(SETTINGS_SCHEMA),
    )?.[1];
  if (type === "drawer") return false;
  return type === "page" || type === "notification" ? true : null;
}

/** What Setup's last step and Home know about the published theme. */
export interface ThemeCheck {
  name: string;
  supported: boolean;
  /** Null when we can't say: another theme's drawer, or a setting we don't know
   * or couldn't read. */
  drawerOff: boolean | null;
}

/** Throws if the drawer files can't be read. Unreadable settings go to `onError`: the
 * theme is still a supported one, and only the drawer warning is lost. */
export function checkTheme(
  theme: { name: string; files: ThemeFiles | null },
  onError: (e: unknown) => void,
): ThemeCheck {
  const supported = hasKnownDrawer(theme.files);
  let drawerOff: boolean | null = null;
  if (supported && theme.files) {
    try {
      drawerOff = drawerTurnedOff(theme.files);
    } catch (e) {
      onError(e);
    }
  }
  return { name: theme.name, supported, drawerOff };
}

export interface ThemeState {
  theme: ThemeCheck | null;
  /** The last check found the drawer on after it was off, e.g. in the theme editor. */
  turnedOn: boolean;
}

/** The state after another check. One that couldn't read the cart setting keeps what we
 * knew about the same theme: not knowing is never "turned on". */
export function afterCheck(prev: ThemeState, next: ThemeCheck): ThemeState {
  const known = prev.theme?.name === next.name ? prev.theme.drawerOff : null;
  return {
    theme:
      next.supported && next.drawerOff === null
        ? { ...next, drawerOff: known }
        : next,
    turnedOn: prev.theme?.drawerOff === true && next.drawerOff === false,
  };
}
