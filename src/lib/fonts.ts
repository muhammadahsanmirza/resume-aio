/**
 * Font registry for both preview (Google Fonts CSS) and PDF (@react-pdf/renderer).
 * All fonts are free via Google Fonts.
 */

export interface FontEntry {
  name: string;
  category: "sans-serif" | "serif" | "monospace" | "display";
  googleFamily: string; // Google Fonts family parameter
  pdfFamily: string;    // @react-pdf/renderer family name
  weights: number[];
}

// ── Curated font list ─────────────────────────────────────────────────────────

export const FONT_REGISTRY: FontEntry[] = [
  // Sans-serif
  { name: "Inter", category: "sans-serif", googleFamily: "Inter", pdfFamily: "Inter", weights: [400, 500, 600, 700] },
  { name: "Roboto", category: "sans-serif", googleFamily: "Roboto", pdfFamily: "Roboto", weights: [400, 500, 700] },
  { name: "Open Sans", category: "sans-serif", googleFamily: "Open+Sans", pdfFamily: "Open Sans", weights: [400, 600, 700] },
  { name: "Lato", category: "sans-serif", googleFamily: "Lato", pdfFamily: "Lato", weights: [400, 700] },
  { name: "Poppins", category: "sans-serif", googleFamily: "Poppins", pdfFamily: "Poppins", weights: [400, 500, 600, 700] },
  { name: "Nunito", category: "sans-serif", googleFamily: "Nunito", pdfFamily: "Nunito", weights: [400, 600, 700] },
  { name: "Outfit", category: "sans-serif", googleFamily: "Outfit", pdfFamily: "Outfit", weights: [400, 500, 600, 700] },
  { name: "Source Sans 3", category: "sans-serif", googleFamily: "Source+Sans+3", pdfFamily: "Source Sans 3", weights: [400, 600, 700] },
  { name: "Raleway", category: "sans-serif", googleFamily: "Raleway", pdfFamily: "Raleway", weights: [400, 500, 600, 700] },
  // Serif
  { name: "Merriweather", category: "serif", googleFamily: "Merriweather", pdfFamily: "Merriweather", weights: [400, 700] },
  { name: "Playfair Display", category: "serif", googleFamily: "Playfair+Display", pdfFamily: "Playfair Display", weights: [400, 600, 700] },
  { name: "Lora", category: "serif", googleFamily: "Lora", pdfFamily: "Lora", weights: [400, 500, 600, 700] },
  { name: "EB Garamond", category: "serif", googleFamily: "EB+Garamond", pdfFamily: "EB Garamond", weights: [400, 500, 600, 700] },
  { name: "Crimson Text", category: "serif", googleFamily: "Crimson+Text", pdfFamily: "Crimson Text", weights: [400, 600, 700] },
  // Monospace
  { name: "JetBrains Mono", category: "monospace", googleFamily: "JetBrains+Mono", pdfFamily: "JetBrains Mono", weights: [400, 500, 700] },
  { name: "Fira Code", category: "monospace", googleFamily: "Fira+Code", pdfFamily: "Fira Code", weights: [400, 500, 700] },
  // Display
  { name: "Montserrat", category: "display", googleFamily: "Montserrat", pdfFamily: "Montserrat", weights: [400, 500, 600, 700] },
  { name: "Oswald", category: "display", googleFamily: "Oswald", pdfFamily: "Oswald", weights: [400, 500, 600, 700] },
];

// Built-in system fonts (always available, no loading needed)
export const SYSTEM_FONTS: FontEntry[] = [
  { name: "Arial", category: "sans-serif", googleFamily: "", pdfFamily: "Helvetica", weights: [400, 700] },
  { name: "Times New Roman", category: "serif", googleFamily: "", pdfFamily: "Times-Roman", weights: [400, 700] },
  { name: "Courier New", category: "monospace", googleFamily: "", pdfFamily: "Courier", weights: [400, 700] },
];

export const ALL_FONTS: FontEntry[] = [...SYSTEM_FONTS, ...FONT_REGISTRY];

// ── Google Fonts CSS URL builder ──────────────────────────────────────────────

export function buildGoogleFontsUrl(fontNames: string[]): string {
  const entries = fontNames
    .map((name) => FONT_REGISTRY.find((f) => f.name === name))
    .filter((f): f is FontEntry => !!f && f.googleFamily.length > 0);

  if (entries.length === 0) return "";

  const families = entries.map(
    (f) => `family=${f.googleFamily}:wght@${f.weights.join(";")}`
  );
  return `https://fonts.googleapis.com/css2?${families.join("&")}&display=swap`;
}

// ── @react-pdf/renderer helpers ───────────────────────────────────────────────

const PDF_WEIGHT_MAP: Record<number, string> = {
  400: "normal",
  500: "medium",
  600: "semibold",
  700: "bold",
};

/**
 * Register a Google Font for use with @react-pdf/renderer.
 * Must be called before generating PDF. Uses Google Fonts TTF endpoint.
 */
export function buildPdfFontSources(fontName: string) {
  const entry = FONT_REGISTRY.find((f) => f.name === fontName);
  if (!entry || !entry.googleFamily) return null;

  return entry.weights.map((w) => ({
    src: `https://fonts.googleapis.com/css2?family=${entry.googleFamily}:wght@${w}&display=swap`,
    fontWeight: PDF_WEIGHT_MAP[w] ?? "normal",
    fontStyle: "normal" as const,
  }));
}

// ── CSS font-family string ────────────────────────────────────────────────────

export function cssFontFamily(fontName: string): string {
  const entry = ALL_FONTS.find((f) => f.name === fontName);
  if (!entry) return `"${fontName}", sans-serif`;
  const fallback = entry.category === "serif" ? "serif" : entry.category === "monospace" ? "monospace" : "sans-serif";
  return `"${fontName}", ${fallback}`;
}

// ── Heading style helper ──────────────────────────────────────────────────────

export function applyHeadingStyle(text: string, style: "uppercase" | "titlecase" | "normal"): string {
  switch (style) {
    case "uppercase": return text.toUpperCase();
    case "titlecase": return text.replace(/\w\S*/g, (t) => t.charAt(0).toUpperCase() + t.slice(1).toLowerCase());
    case "normal": return text;
  }
}
