import Script from "next/script";
import { analyticsEnabled, goatCounterUrl } from "@/lib/analytics/config";

export function AnalyticsLoader() {
  if (!analyticsEnabled) return null;
  return <Script src="https://gc.zgo.at/count.js" data-goatcounter={goatCounterUrl} strategy="afterInteractive" async />;
}
