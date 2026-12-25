// Wired 4x product-image views: main / infographic / lifestyle / angle.
// View is encoded in the filename (…-main.webp etc.); anything else
// falls back to a numbered detail label.
const VIEW_LABELS: Record<string, string> = {
  main: 'Hauptansicht',
  infographic: 'Produktmerkmale',
  lifestyle: 'Anwendungsansicht',
  angle: 'Seitenansicht',
};

export function productImageAlt(productName: string, imageUrl: string, index: number): string {
  const match = /-(main|infographic|lifestyle|angle)\.[a-z0-9]+(?:\?.*)?$/i.exec(imageUrl || '');
  const label = match ? VIEW_LABELS[match[1].toLowerCase()] : `Detailansicht ${index + 1}`;
  return `${productName} – ${label}`;
}
