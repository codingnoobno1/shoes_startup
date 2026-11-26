export type ThemePaletteEntry = {
  role: string;
  label: string;
  hex: string;
  usage: string;
};

export type StoreTheme = {
  id: string;
  name: string;
  family: string;
  number: string;
  description: string;
  bestFor: string;
  personality: string[];
  palette: ThemePaletteEntry[];
};

// Tarun's approved default direction: Royal blue background, white text, subtle gold highlights
export const DEFAULT_THEME_ID = "royal-blue-prestige";
export const THEME_STORAGE_KEY = "lbi-store-theme-v2";
export const THEME_EVENT = "lbi-store-theme-change";

export const storeThemes: StoreTheme[] = [
  {
    id: "royal-blue-prestige",
    number: "01",
    name: "Royal Blue Prestige",
    family: "Signature dark royal",
    description: "Deep royal blue surfaces, crisp white typography, and restrained antique gold highlights across the entire storefront.",
    bestFor: "Luca Brasi flagship storefront (Tarun's royal blue, white & gold brief)",
    personality: ["Royal", "Crisp", "Flagship"],
    palette: [
      { role: "primary", label: "Deep Royal Blue", hex: "#07162F", usage: "Navigation, hero, footer and primary surfaces" },
      { role: "secondary", label: "Sovereign Blue", hex: "#102854", usage: "Elevated cards, forms and product stages" },
      { role: "accent", label: "Subtle Gold", hex: "#C9A45D", usage: "Primary actions, pricing highlights and fine rules" },
      { role: "accentSoft", label: "Champagne Gold", hex: "#E4CD90", usage: "Hover states, badges and luminous cues" },
      { role: "background", label: "Royal Canvas", hex: "#0A1B3D", usage: "Full-page royal blue storefront canvas" },
      { role: "surface", label: "Elevated Navy", hex: "#112852", usage: "Cards, checkout panels and modals" },
      { role: "text", label: "Pure White", hex: "#FFFFFF", usage: "High-contrast headings and body copy" },
      { role: "muted", label: "Ice Slate", hex: "#C2CFE4", usage: "Supporting labels and descriptions" },
    ],
  },
  {
    id: "noir-champagne",
    number: "02",
    name: "Noir & Champagne Gold",
    family: "International couture",
    description: "True obsidian black canvas with brushed champagne gold accents and gallery-crisp white typography.",
    bestFor: "International luxury menswear brief (black & champagne gold identity)",
    personality: ["Couture", "Noir", "Opulent"],
    palette: [
      { role: "primary", label: "Obsidian Black", hex: "#08090C", usage: "Navigation, hero and footer" },
      { role: "secondary", label: "Charcoal Atelier", hex: "#171A21", usage: "Product stages and elevated panels" },
      { role: "accent", label: "Champagne Gold", hex: "#D6B472", usage: "Buttons, monogram accents and borders" },
      { role: "accentSoft", label: "Pale Champagne", hex: "#EAD4A3", usage: "Hover states and highlights" },
      { role: "background", label: "Deep Noir", hex: "#0C0D11", usage: "Immersive black storefront canvas" },
      { role: "surface", label: "Smoked Onyx", hex: "#151820", usage: "Product cards and forms" },
      { role: "text", label: "Crisp Ivory White", hex: "#FAF8F3", usage: "Editorial headings and copy" },
      { role: "muted", label: "Warm Pewter", hex: "#B9B4A9", usage: "Metadata and supporting copy" },
    ],
  },
  {
    id: "royal-heritage",
    number: "03",
    name: "Royal Heritage (Light)",
    family: "Editorial classic",
    description: "Midnight blue header paired with warm porcelain editorial pages and antique gold detail.",
    bestFor: "Daylight editorial browsing and classic private-label lookbooks",
    personality: ["Regal", "Editorial", "Tailored"],
    palette: [
      { role: "primary", label: "Midnight Navy", hex: "#07162F", usage: "Navigation, hero, footer, dominant brand field" },
      { role: "secondary", label: "Sovereign Blue", hex: "#112B54", usage: "Depth, gradients, product stages" },
      { role: "accent", label: "Antique Gold", hex: "#C9A45D", usage: "Primary actions, rules, highlights" },
      { role: "accentSoft", label: "Champagne", hex: "#E0C887", usage: "Hover states and luminous detail" },
      { role: "background", label: "Porcelain", hex: "#F6F3EC", usage: "Main editorial canvas" },
      { role: "surface", label: "Ivory", hex: "#FFFDF8", usage: "Cards, forms, elevated surfaces" },
      { role: "text", label: "Ink Navy", hex: "#07162F", usage: "Headings and high-emphasis text" },
      { role: "muted", label: "Blue Grey", hex: "#6B7687", usage: "Descriptions and supporting labels" },
    ],
  },
  {
    id: "executive-ivory",
    number: "04",
    name: "Executive Ivory",
    family: "Enterprise luxury",
    description: "Boardroom ink blue, warm ivory canvas, and refined copper accents.",
    bestFor: "Enterprise buyers, distributor presentations, premium B2B",
    personality: ["Assured", "Clear", "Commercial"],
    palette: [
      { role: "primary", label: "Boardroom Ink", hex: "#10233F", usage: "Navigation, authority, key sections" },
      { role: "secondary", label: "Steel Blue", hex: "#35536F", usage: "Supporting panels and depth" },
      { role: "accent", label: "Burnished Copper", hex: "#B97943", usage: "Calls to action and commercial emphasis" },
      { role: "accentSoft", label: "Soft Copper", hex: "#D8A171", usage: "Hover and selection states" },
      { role: "background", label: "Executive Ivory", hex: "#F7F3EA", usage: "Main professional canvas" },
      { role: "surface", label: "Paper White", hex: "#FFFEFB", usage: "Tables, cards and forms" },
      { role: "text", label: "Carbon Ink", hex: "#172231", usage: "Readable enterprise typography" },
      { role: "muted", label: "Slate", hex: "#667383", usage: "Metadata and secondary copy" },
    ],
  },
  {
    id: "noir-atelier",
    number: "05",
    name: "Noir Atelier",
    family: "Fashion monochrome",
    description: "Near-black tailoring, graphite layers, and platinum details for a cinematic fashion house mood.",
    bestFor: "Editorial drops, evening collections, monochrome campaigns",
    personality: ["Cinematic", "Restrained", "Exclusive"],
    palette: [
      { role: "primary", label: "True Noir", hex: "#090A0C", usage: "Immersive navigation and hero fields" },
      { role: "secondary", label: "Graphite", hex: "#202329", usage: "Layered dark surfaces" },
      { role: "accent", label: "Platinum", hex: "#BFC2C7", usage: "Fine rules, controls and premium cues" },
      { role: "accentSoft", label: "Silver Mist", hex: "#E1E2E4", usage: "Hover states and bright details" },
      { role: "background", label: "Gallery Grey", hex: "#E9E9E7", usage: "Neutral product canvas" },
      { role: "surface", label: "Atelier White", hex: "#F8F8F6", usage: "Clean content cards" },
      { role: "text", label: "Near Black", hex: "#111216", usage: "Editorial headings and copy" },
      { role: "muted", label: "Concrete", hex: "#6F7278", usage: "Understated support text" },
    ],
  },
  {
    id: "emerald-estate",
    number: "06",
    name: "Emerald Estate",
    family: "Heritage modern",
    description: "Deep racing green, parchment, and brass create a cultivated club-room sense of permanence.",
    bestFor: "Leather goods, festive tailoring, heritage storytelling",
    personality: ["Cultivated", "Warm", "Enduring"],
    palette: [
      { role: "primary", label: "Estate Green", hex: "#0D2B24", usage: "Brand fields and navigation" },
      { role: "secondary", label: "Racing Green", hex: "#1E4A3D", usage: "Depth and natural richness" },
      { role: "accent", label: "Aged Brass", hex: "#B79552", usage: "Buttons, seals and highlights" },
      { role: "accentSoft", label: "Sage Gold", hex: "#D0B879", usage: "Hover states and softer emphasis" },
      { role: "background", label: "Parchment", hex: "#F3EFE3", usage: "Warm editorial canvas" },
      { role: "surface", label: "Linen", hex: "#FBF9F2", usage: "Product cards and forms" },
      { role: "text", label: "Forest Ink", hex: "#11241F", usage: "Headings and narrative copy" },
      { role: "muted", label: "Moss Grey", hex: "#68776F", usage: "Supporting descriptions" },
    ],
  },
  {
    id: "burgundy-reserve",
    number: "07",
    name: "Burgundy Reserve",
    family: "Warm premium",
    description: "Oxblood, wine, and champagne tones built for expressive occasionwear.",
    bestFor: "Wedding edits, festive campaigns, premium gifting",
    personality: ["Expressive", "Warm", "Ceremonial"],
    palette: [
      { role: "primary", label: "Oxblood", hex: "#3A111B", usage: "Primary brand and hero fields" },
      { role: "secondary", label: "Reserve Wine", hex: "#6A2636", usage: "Layered depth and emphasis" },
      { role: "accent", label: "Champagne Gold", hex: "#C8A56A", usage: "Primary actions and luxury detail" },
      { role: "accentSoft", label: "Rose Champagne", hex: "#E0C095", usage: "Hover and decorative highlights" },
      { role: "background", label: "Blush Stone", hex: "#F5EEEA", usage: "Soft campaign canvas" },
      { role: "surface", label: "Warm White", hex: "#FFF9F5", usage: "Cards and elevated surfaces" },
      { role: "text", label: "Wine Ink", hex: "#2B151A", usage: "Headings and formal copy" },
      { role: "muted", label: "Mauve Grey", hex: "#7A696D", usage: "Supporting information" },
    ],
  },
  {
    id: "marketplace-mosaic",
    number: "08",
    name: "Marketplace Mosaic",
    family: "High-density commerce",
    description: "A discovery-first Amazon/Flipkart-style portal with promotional tiles, category cards, and compact deal rows.",
    bestFor: "Large catalogues, offer-led retail, rapid category discovery",
    personality: ["Energetic", "Familiar", "Conversion-led"],
    palette: [
      { role: "primary", label: "Commerce Navy", hex: "#131A22", usage: "Navigation, utility bars and strong retail contrast" },
      { role: "secondary", label: "Marketplace Teal", hex: "#0B5C50", usage: "Category navigation and trusted service cues" },
      { role: "accent", label: "Deal Orange", hex: "#FF7A1A", usage: "Promotions, deal cards and primary actions" },
      { role: "accentSoft", label: "Offer Gold", hex: "#FFD36A", usage: "Savings, ratings and highlighted offers" },
      { role: "background", label: "Commerce Cloud", hex: "#E9EEF1", usage: "Dense marketplace canvas" },
      { role: "surface", label: "Card White", hex: "#FFFFFF", usage: "Product tiles and category modules" },
      { role: "text", label: "Retail Ink", hex: "#111827", usage: "Bold, direct shopping typography" },
      { role: "muted", label: "Utility Grey", hex: "#667085", usage: "Secondary labels and supporting details" },
    ],
  },
];

export function getStoreTheme(id: string) {
  return storeThemes.find((theme) => theme.id === id) ?? storeThemes[0];
}
