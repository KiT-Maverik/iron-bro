const specialLabels: Readonly<Record<string, string>> = {
  "ai-engineering": "AI engineering",
  "api": "API",
  "ci": "CI",
  "github": "GitHub",
  "ux": "UX",
};

export function categoryLabel(category: string): string {
  return specialLabels[category] ??
    category.replace(/-/g, " ").replace(/\b\w/g, (letter) => letter.toUpperCase());
}
