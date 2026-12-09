// Analytics are off unless a GoatCounter endpoint is configured at build time,
// e.g. NEXT_PUBLIC_GOATCOUNTER_URL=https://yourcode.goatcounter.com/count
// GoatCounter doesn't use cookies and we only ever send event names.
export const goatCounterUrl = process.env.NEXT_PUBLIC_GOATCOUNTER_URL ?? "";

export const analyticsEnabled = goatCounterUrl.startsWith("https://");

function originOf(url: string): string[] {
  try {
    return [new URL(url).origin];
  } catch {
    return [];
  }
}

export const analyticsOrigins = analyticsEnabled
  ? { script: ["https://gc.zgo.at"], connect: originOf(goatCounterUrl) }
  : { script: [] as string[], connect: [] as string[] };
