const specialLabels: Readonly<Record<string, string>> = {
  "ai-engineering": "AI engineering",
  "api": "API",
  "ci": "CI",
  "github": "GitHub",
};

export function categoryLabel(category: string): string {
  return specialLabels[category] ??
    category.replace(/-/g, " ").replace(/\b\w/g, (letter) => letter.toUpperCase());
}
