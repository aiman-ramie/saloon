export const DEFAULT_SALON_THEME = "warm-neutral";

export const SALON_THEMES = [
  {
    id: "warm-neutral",
    name: "Warm Neutral",
    description: "Warm taupe with soft ivory surfaces.",
    colors: {
      primary: "#79583F",
      sidebar: "#342A25",
      text: "#342A25",
      muted: "#6B5A4E",
      background: "#FAF7F3",
      surface: "#FFFFFF",
      surfaceAlt: "#E8D9CB",
      border: "#E8D9CB",
    },
  },
  {
    id: "rose-blush",
    name: "Rose Blush",
    description: "Soft rose with a deep berry sidebar.",
    colors: {
      primary: "#8B4256",
      sidebar: "#38252B",
      text: "#38252B",
      muted: "#71545D",
      background: "#FCF5F6",
      surface: "#FFFFFF",
      surfaceAlt: "#F1E2E6",
      border: "#F1E2E6",
    },
  },
  {
    id: "ocean-blue",
    name: "Ocean Blue",
    description: "Calm blue with cool, airy surfaces.",
    colors: {
      primary: "#245B78",
      sidebar: "#19323D",
      text: "#19323D",
      muted: "#4C6470",
      background: "#F1F7F9",
      surface: "#FFFFFF",
      surfaceAlt: "#DDEBF0",
      border: "#DDEBF0",
    },
  },
  {
    id: "sage-green",
    name: "Sage Green",
    description: "Natural green with a fresh neutral canvas.",
    colors: {
      primary: "#3F684B",
      sidebar: "#25372A",
      text: "#25372A",
      muted: "#52675A",
      background: "#F3F7F3",
      surface: "#FFFFFF",
      surfaceAlt: "#E1EAE2",
      border: "#E1EAE2",
    },
  },
  {
    id: "royal-plum",
    name: "Royal Plum",
    description: "Rich plum paired with soft lilac neutrals.",
    colors: {
      primary: "#63406F",
      sidebar: "#33273A",
      text: "#33273A",
      muted: "#66566B",
      background: "#F7F4F8",
      surface: "#FFFFFF",
      surfaceAlt: "#E8DFEC",
      border: "#E8DFEC",
    },
  },
  {
    id: "charcoal-gold",
    name: "Charcoal Gold",
    description: "Elegant gold accents on charcoal neutrals.",
    colors: {
      primary: "#765716",
      sidebar: "#332E22",
      text: "#332E22",
      muted: "#665E49",
      background: "#F8F6F0",
      surface: "#FFFFFF",
      surfaceAlt: "#EAE5D7",
      border: "#EAE5D7",
    },
  },
];

const salonThemesById = new Map(SALON_THEMES.map((theme) => [theme.id, theme]));

function hexToRgb(hex) {
  return hex.slice(1).match(/.{2}/g).map((channel) => Number.parseInt(channel, 16));
}

function luminance(rgb) {
  return rgb.map((value) => {
    const channel = value / 255;
    return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  }).reduce((sum, value, index) => sum + value * [0.2126, 0.7152, 0.0722][index], 0);
}

function contrast(first, second) {
  return (Math.max(first, second) + 0.05) / (Math.min(first, second) + 0.05);
}

function foregroundFor(hex) {
  const colorLuminance = luminance(hexToRgb(hex));
  const darkLuminance = luminance([17, 17, 17]);
  return contrast(colorLuminance, 1) >= contrast(colorLuminance, darkLuminance) ? "#FFFFFF" : "#111111";
}

export function getSalonThemeColors(themeId, customColors = null) {
  const { colors } = salonThemesById.get(themeId) ?? salonThemesById.get(DEFAULT_SALON_THEME);

  return { ...colors, ...customColors };
}

export function getSalonThemeStyle(themeId, customColors = null) {
  const colors = getSalonThemeColors(themeId, customColors);
  const primaryRgb = hexToRgb(colors.primary);
  const inkRgb = hexToRgb(colors.text);
  const sidebarRgb = hexToRgb(colors.sidebar);
  const borderRgb = hexToRgb(colors.border);

  return {
    "--salon-ink": colors.text,
    "--salon-ink-rgb": inkRgb.join(" "),
    "--salon-purple": colors.sidebar,
    "--salon-purple-rgb": sidebarRgb.join(" "),
    "--salon-sidebar-contrast": foregroundFor(colors.sidebar),
    "--salon-sidebar-contrast-rgb": hexToRgb(foregroundFor(colors.sidebar)).join(" "),
    "--salon-muted": colors.muted,
    "--salon-violet": colors.primary,
    "--salon-violet-rgb": primaryRgb.join(" "),
    "--salon-brand-contrast": foregroundFor(colors.primary),
    "--salon-lavender": colors.background,
    "--salon-surface": colors.surface,
    "--salon-surface-alt": colors.surfaceAlt,
    "--salon-border": colors.border,
    "--salon-border-rgb": borderRgb.join(" "),
    "--bs-primary": colors.primary,
    "--bs-primary-rgb": primaryRgb.join(", "),
    "--bs-link-color": colors.primary,
    "--bs-link-hover-color": colors.text,
    "--bs-focus-ring-color": `rgb(${primaryRgb.join(" ")} / 25%)`,
    "--bs-body-color": colors.text,
    "--bs-body-bg": colors.background,
    "--fd-ink": colors.text,
    "--fd-plum": colors.primary,
    "--fd-border": colors.border,
    "--fd-outline": colors.primary,
    "--fd-canvas": colors.background,
  };
}
