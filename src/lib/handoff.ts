// Lets the home page pass files to a tool page during client-side navigation.
// It's just memory: nothing is persisted, and a reload clears it.
let pending: { slug: string; files: File[] } | null = null;

export function setPendingFiles(slug: string, files: File[]): void {
  pending = { slug, files };
}

export function takePendingFiles(slug: string): File[] | null {
  if (!pending || pending.slug !== slug) return null;
  const files = pending.files;
  pending = null;
  return files;
}
