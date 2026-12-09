import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { cn } from "@/lib/utils";

export function PrivacyNotice({ className }: { className?: string }) {
  return (
    <div className={cn("flex gap-3 rounded-lg border border-green-200 bg-green-50 p-4 text-sm text-green-950", className)}>
      <ShieldCheck className="mt-0.5 size-4 shrink-0 text-green-700" aria-hidden />
      <p>
        Your files are processed on this device, inside your browser. They are not uploaded to a server and nothing is stored after you
        close the page.{" "}
        <Link href="/privacy-policy/" className="font-medium underline underline-offset-2">
          Privacy policy
        </Link>
      </p>
    </div>
  );
}
