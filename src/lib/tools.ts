import type { LucideIcon } from "lucide-react";
import {
  Combine,
  Crop,
  FileArchive,
  FileImage,
  ImageDown,
  Images,
  Minimize2,
  RefreshCw,
  Ratio,
  Scissors,
  Signature,
} from "lucide-react";

export type ToolCategory = "image" | "pdf";

export interface ToolInfo {
  slug: string;
  name: string;
  shortName: string;
  description: string;
  category: ToolCategory;
  icon: LucideIcon;
  related: string[];
}

export const tools: ToolInfo[] = [
  {
    slug: "image-to-kb",
    name: "Compress Image to Exact KB",
    shortName: "Photo to KB",
    description: "Set a maximum size like 50 KB and get the best quality that fits under it.",
    category: "image",
    icon: ImageDown,
    related: ["photo-resizer", "image-compressor", "signature-resizer"],
  },
  {
    slug: "image-compressor",
    name: "Image Compressor",
    shortName: "Image Compressor",
    description: "Shrink JPG, PNG and WebP images with a quality slider and live preview.",
    category: "image",
    icon: Minimize2,
    related: ["image-to-kb", "image-converter", "photo-resizer"],
  },
  {
    slug: "photo-resizer",
    name: "Photo Resizer",
    shortName: "Photo Resizer",
    description: "Change width and height in pixels or by percentage, with aspect ratio locked.",
    category: "image",
    icon: Ratio,
    related: ["image-to-kb", "signature-resizer", "image-compressor"],
  },
  {
    slug: "signature-resizer",
    name: "Signature Resizer",
    shortName: "Signature Resizer",
    description: "Crop, trim whitespace, whiten the background and fit a signature to size and KB.",
    category: "image",
    icon: Signature,
    related: ["image-to-kb", "photo-resizer", "image-converter"],
  },
  {
    slug: "image-converter",
    name: "Image Format Converter",
    shortName: "JPG / PNG / WebP",
    description: "Convert between JPG, PNG and WebP, one file or a whole batch with ZIP download.",
    category: "image",
    icon: RefreshCw,
    related: ["image-compressor", "image-to-pdf", "image-to-kb"],
  },
  {
    slug: "image-to-pdf",
    name: "Image to PDF",
    shortName: "Image to PDF",
    description: "Combine photos or scans into one PDF. Reorder, rotate, pick page size and margins.",
    category: "image",
    icon: FileImage,
    related: ["pdf-compressor", "pdf-merge", "image-compressor"],
  },
  {
    slug: "pdf-compressor",
    name: "PDF Compressor",
    shortName: "PDF Compressor",
    description: "Try lossless optimisation first, or rebuild scanned PDFs at a lower resolution.",
    category: "pdf",
    icon: FileArchive,
    related: ["pdf-merge", "pdf-split", "image-to-pdf"],
  },
  {
    slug: "pdf-merge",
    name: "PDF Merge",
    shortName: "PDF Merge",
    description: "Join several PDFs into one file in the order you choose.",
    category: "pdf",
    icon: Combine,
    related: ["pdf-split", "pdf-compressor", "image-to-pdf"],
  },
  {
    slug: "pdf-split",
    name: "PDF Split",
    shortName: "PDF Split",
    description: "Extract page ranges or every page as separate files.",
    category: "pdf",
    icon: Scissors,
    related: ["pdf-merge", "pdf-to-jpg", "pdf-compressor"],
  },
  {
    slug: "pdf-to-jpg",
    name: "PDF to JPG",
    shortName: "PDF to JPG",
    description: "Turn PDF pages into JPG or PNG images and download them one by one or as ZIP.",
    category: "pdf",
    icon: Images,
    related: ["pdf-split", "image-to-pdf", "image-compressor"],
  },
];

export const popularToolSlugs = [
  "image-to-kb",
  "signature-resizer",
  "image-compressor",
  "image-to-pdf",
  "pdf-compressor",
  "image-converter",
  "pdf-merge",
  "pdf-to-jpg",
];

export function getTool(slug: string): ToolInfo {
  const tool = tools.find((t) => t.slug === slug);
  if (!tool) throw new Error("Unknown tool: " + slug);
  return tool;
}

export function toolHref(slug: string): string {
  return "/tools/" + slug + "/";
}

// Crop is used for the signature tool card on the tools index.
export const CropIcon = Crop;
