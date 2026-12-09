// Upload requirements taken from official notifications. Every entry with
// verified: true was checked against the linked document on lastVerified.
// Requirements change between cycles, so always re-check before relying on them.

export interface FileSpec {
  label: string;
  /** Pixel dimensions, when the notice gives them. */
  width?: number;
  height?: number;
  /** Free-text dimension note (for cm-based or ranged sizes). */
  dimensionNote?: string;
  minKb?: number;
  maxKb?: number;
  formats: string;
  /** Which tool prepares this file. */
  tool: "image-to-kb" | "signature-resizer" | "pdf-compressor";
}

export interface Preset {
  id: string;
  name: string;
  category: "Banking" | "Government jobs" | "Entrance exams" | "General";
  verified: boolean;
  files: FileSpec[];
  notes: string[];
  source?: { title: string; url: string };
  lastVerified?: string;
}

export const LAST_CHECKED = "2026-12-09";

export const presets: Preset[] = [
  {
    id: "ibps-po-xvi",
    name: "IBPS PO/MT (CRP PO/MT-XVI)",
    category: "Banking",
    verified: true,
    files: [
      {
        label: "Photograph",
        width: 200,
        height: 230,
        minKb: 20,
        maxKb: 50,
        formats: "JPG/JPEG",
        dimensionNote: "200 × 230 px preferred (4.5 cm × 3.5 cm)",
        tool: "image-to-kb",
      },
      {
        label: "Signature",
        width: 140,
        height: 60,
        minKb: 10,
        maxKb: 20,
        formats: "JPG/JPEG",
        dimensionNote: "140 × 60 px preferred",
        tool: "signature-resizer",
      },
      {
        label: "Left thumb impression",
        width: 240,
        height: 240,
        minKb: 20,
        maxKb: 50,
        formats: "JPG/JPEG",
        dimensionNote: "240 × 240 px at 200 DPI (3 cm × 3 cm)",
        tool: "image-to-kb",
      },
      {
        label: "Hand-written declaration",
        width: 800,
        height: 400,
        minKb: 50,
        maxKb: 100,
        formats: "JPG/JPEG",
        dimensionNote: "800 × 400 px at 200 DPI (10 cm × 5 cm)",
        tool: "image-to-kb",
      },
    ],
    notes: [
      "Photo: recent colour passport-style picture on a light, preferably white, background. No caps, hats or dark glasses.",
      "Signature must be signed by the candidate in black ink on white paper. Signatures in capital letters are not accepted.",
      "A live photograph is also captured during the application.",
    ],
    source: {
      title: "IBPS CRP PO/MT-XVI detailed notification (30 June 2026)",
      url: "https://www.ibps.in/wp-content/uploads/Detailed-Notification_CRP-PO-XVI_Final_V1_30.06.2026.pdf",
    },
    lastVerified: LAST_CHECKED,
  },
  {
    id: "upsc-caf",
    name: "UPSC Common Application Form (all exams)",
    category: "Government jobs",
    verified: true,
    files: [
      {
        label: "Photograph",
        minKb: 20,
        maxKb: 200,
        formats: "JPG (file named photo)",
        dimensionNote: "No pixel size given; the face must cover at least 75% of the photo",
        tool: "image-to-kb",
      },
      {
        label: "Signature (three signatures in one image)",
        minKb: 20,
        maxKb: 100,
        formats: "JPG (file named signature)",
        dimensionNote: "350–500 pixels",
        tool: "signature-resizer",
      },
    ],
    notes: [
      "Photo background must be plain white, with the full face, both ears visible and eyes open.",
      "Sign three times vertically, one below the other, in black ink on plain white paper, and scan all three as a single image.",
      "A live photograph must also be captured; it is matched against the uploaded photo.",
    ],
    source: {
      title: "UPSC: Instructions for uploading the photo & signature",
      url: "https://upsconline.nic.in/caf/assets/PDF/instruction-photo-signature-upload-upsc.pdf",
    },
    lastVerified: LAST_CHECKED,
  },
  {
    id: "jee-main-2026",
    name: "JEE (Main) 2026, NTA",
    category: "Entrance exams",
    verified: true,
    files: [
      { label: "Photograph", minKb: 10, maxKb: 200, formats: "JPG/JPEG", dimensionNote: "No pixel size given", tool: "image-to-kb" },
      { label: "Signature", minKb: 10, maxKb: 100, formats: "JPG/JPEG", dimensionNote: "No pixel size given", tool: "signature-resizer" },
      { label: "Class 10 certificate / marksheet", minKb: 50, maxKb: 300, formats: "PDF", tool: "pdf-compressor" },
    ],
    notes: [
      "Photo: recent passport-size colour photograph with 80% of the face visible (no mask), including ears, against a white background.",
      "A live photograph is also captured while filling the form.",
    ],
    source: {
      title: "NTA JEE (Main) 2026 Information Bulletin",
      url: "https://cdnbbsr.s3waas.gov.in/s3f8e59f4b2fe7c5705bf878bbd494ccdf/uploads/2025/10/202510311145384616.pdf",
    },
    lastVerified: LAST_CHECKED,
  },
  {
    id: "ssc-cgl-2025",
    name: "SSC Combined Graduate Level (CGL) 2025",
    category: "Government jobs",
    verified: true,
    files: [
      {
        label: "Signature",
        minKb: 10,
        maxKb: 20,
        formats: "JPEG/JPG",
        dimensionNote: "About 6.0 cm × 2.0 cm in para 9.6; one annexure says about 4.0 cm × 2.0 cm. Check the notification.",
        tool: "signature-resizer",
      },
    ],
    notes: [
      "The photograph is not uploaded: it is captured live through the webcam or mySSC app. Do not capture an existing photo.",
      "Applications made through Aadhaar-based authentication are not rejected on photo or signature grounds.",
    ],
    source: {
      title: "SSC CGL Examination 2025 notice (9 June 2025)",
      url: "https://ssc.gov.in/api/attachment/uploads/masterData/NoticeBoards/CGLE_2025%20Notice_Approved%20final_09062025.pdf",
    },
    lastVerified: LAST_CHECKED,
  },
  {
    id: "general-passport-style",
    name: "Passport-style photo (general preparation)",
    category: "General",
    verified: false,
    files: [
      {
        label: "Photograph",
        width: 350,
        height: 450,
        maxKb: 50,
        formats: "JPG",
        dimensionNote: "3.5 : 4.5 ratio, a common passport-style shape",
        tool: "image-to-kb",
      },
    ],
    notes: [
      "This is a general starting point, not an official requirement. Change the size and limits to match your form.",
      "Use a plain light background, face the camera and avoid shadows.",
    ],
  },
  {
    id: "general-admission",
    name: "College admission / scholarship (general preparation)",
    category: "General",
    verified: false,
    files: [
      { label: "Photograph", maxKb: 100, formats: "JPG", tool: "image-to-kb" },
      { label: "Signature", maxKb: 50, formats: "JPG", tool: "signature-resizer" },
      { label: "Certificates / mark sheets", maxKb: 500, formats: "PDF", tool: "pdf-compressor" },
    ],
    notes: [
      "Admission and scholarship portals all set different limits. These values are only placeholders to get started; enter the exact numbers from your portal.",
    ],
  },
];

/** Link that opens the right tool with the preset's numbers filled in. */
export function presetToolHref(preset: Preset, spec: FileSpec): string {
  if (spec.tool === "pdf-compressor") return "/tools/pdf-compressor/";
  const params = new URLSearchParams();
  if (spec.maxKb) params.set("max", String(spec.maxKb));
  if (spec.minKb) params.set("min", String(spec.minKb));
  if (spec.width) params.set("w", String(spec.width));
  if (spec.height) params.set("h", String(spec.height));
  params.set("preset", preset.name + " – " + spec.label);
  return "/tools/" + spec.tool + "/?" + params.toString();
}
