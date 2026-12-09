/**
 * Parses page selections like "1-3, 5, 8-" (1-based, inclusive) into groups of
 * 0-based page indexes. "8-" means page 8 to the end. Throws a readable message
 * for anything invalid.
 */
export function parseRanges(input: string, pageCount: number): number[][] {
  const text = input.trim();
  if (!text) throw new RangeError("Enter the pages you want, for example 1-3, 5.");
  const groups: number[][] = [];
  for (const raw of text.split(",")) {
    const part = raw.trim();
    if (!part) continue;
    const m = /^(\d+)?\s*(-)?\s*(\d+)?$/.exec(part);
    if (!m || (!m[1] && !m[3])) throw new RangeError("“" + part + "” is not a valid page or range.");
    const start = m[1] ? Number(m[1]) : 1;
    const end = m[2] ? (m[3] ? Number(m[3]) : pageCount) : start;
    if (start < 1 || end < 1) throw new RangeError("Page numbers start at 1.");
    if (start > pageCount || end > pageCount)
      throw new RangeError("This PDF has only " + pageCount + " page" + (pageCount === 1 ? "" : "s") + ".");
    if (start > end) throw new RangeError("“" + part + "” goes backwards. Write it as " + end + "-" + start + ".");
    const group: number[] = [];
    for (let p = start; p <= end; p++) group.push(p - 1);
    groups.push(group);
  }
  if (!groups.length) throw new RangeError("Enter the pages you want, for example 1-3, 5.");
  return groups;
}

/** Unique, sorted pages from all groups. */
export function flattenRanges(groups: number[][]): number[] {
  return Array.from(new Set(groups.flat())).sort((a, b) => a - b);
}

export function describeGroup(group: number[]): string {
  if (group.length === 1) return "page " + (group[0] + 1);
  return "pages " + (group[0] + 1) + "-" + (group[group.length - 1] + 1);
}
