/** Triggers a browser download and releases the temporary URL afterwards. */
export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.rel = "noopener";
  document.body.appendChild(a);
  a.click();
  a.remove();
  // Safari needs the URL to live a little after the click
  setTimeout(() => URL.revokeObjectURL(url), 30_000);
}

export async function zipFiles(files: { name: string; blob: Blob }[]): Promise<Blob> {
  const { default: JSZip } = await import("jszip");
  const zip = new JSZip();
  const used = new Set<string>();
  for (const f of files) {
    let name = f.name;
    // avoid silently overwriting entries with the same name
    for (let n = 2; used.has(name); n++) {
      const dot = f.name.lastIndexOf(".");
      name = dot > 0 ? f.name.slice(0, dot) + " (" + n + ")" + f.name.slice(dot) : f.name + " (" + n + ")";
    }
    used.add(name);
    zip.file(name, f.blob);
  }
  return zip.generateAsync({ type: "blob", compression: "STORE" });
}
