const industryAssetRevision = "20261217-lfs";

export function industryAssetUrl(file: string): string {
  return `${import.meta.env.BASE_URL}industry/${file}?v=${industryAssetRevision}`;
}
