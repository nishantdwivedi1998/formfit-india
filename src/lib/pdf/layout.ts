// Page geometry for Image to PDF. Kept free of pdf-lib so the UI can use it
// for previews without loading the PDF library.
import { containRect, coverRect, type Rect, type Size } from "@/lib/image/dimensions";

export type PageSizeOption = "a4" | "letter" | "original" | "custom";
export type Orientation = "auto" | "portrait" | "landscape";
export type FitMode = "fit" | "fill" | "actual";
export type MarginOption = "none" | "small" | "medium" | "large";

export interface PdfLayout {
  pageSize: PageSizeOption;
  customMm?: Size;
  orientation: Orientation;
  margin: MarginOption;
  fit: FitMode;
}

const PT_PER_MM = 72 / 25.4;
const PAGE_PT: Record<"a4" | "letter", Size> = {
  a4: { width: 595.28, height: 841.89 },
  letter: { width: 612, height: 792 },
};
export const MARGIN_PT: Record<MarginOption, number> = { none: 0, small: 18, medium: 36, large: 54 };

/** Page size in points for an image of the given pixel size (after rotation). */
export function pageSizeFor(image: Size, layout: PdfLayout): Size {
  let page: Size;
  if (layout.pageSize === "original") {
    // 96 px per inch, the usual screen assumption
    page = { width: (image.width * 72) / 96, height: (image.height * 72) / 96 };
    return page;
  }
  if (layout.pageSize === "custom") {
    const mm = layout.customMm ?? { width: 210, height: 297 };
    page = { width: mm.width * PT_PER_MM, height: mm.height * PT_PER_MM };
  } else {
    page = PAGE_PT[layout.pageSize];
  }
  const landscape = layout.orientation === "landscape" || (layout.orientation === "auto" && image.width > image.height);
  const isLandscape = page.width > page.height;
  return landscape === isLandscape ? page : { width: page.height, height: page.width };
}

/** Where the image goes on the page, in points (origin top-left). */
export function placeImage(image: Size, page: Size, layout: PdfLayout): Rect {
  const m = layout.pageSize === "original" ? 0 : MARGIN_PT[layout.margin];
  const box = { width: Math.max(1, page.width - 2 * m), height: Math.max(1, page.height - 2 * m) };
  let r: Rect;
  if (layout.fit === "fill") r = coverRect(image, box);
  else if (layout.fit === "actual") {
    const natural = { width: (image.width * 72) / 96, height: (image.height * 72) / 96 };
    r =
      natural.width <= box.width && natural.height <= box.height
        ? { x: (box.width - natural.width) / 2, y: (box.height - natural.height) / 2, ...natural }
        : containRect(image, box);
  } else r = containRect(image, box);
  return { x: r.x + m, y: r.y + m, width: r.width, height: r.height };
}
