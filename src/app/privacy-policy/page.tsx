import { LegalPage } from "@/components/legal-page";
import { pageMetadata } from "@/lib/seo/metadata";
import { analyticsEnabled } from "@/lib/analytics/config";
import { siteConfig } from "@/lib/site";

export const metadata = pageMetadata({
  title: "Privacy Policy",
  description: "How FormFit India handles your files and data: files are processed in your browser and are never uploaded to our server.",
  path: "/privacy-policy/",
});

export default function PrivacyPolicyPage() {
  return (
    <LegalPage title="Privacy Policy" updated="9 December 2026">
      <p>
        This policy explains what happens to your files and data when you use {siteConfig.name} (“the site”). In short: your files stay on
        your device.
      </p>
      <h2>Your files</h2>
      <ul>
        <li>
          All tools process files locally in your browser using JavaScript. Files are <strong>not uploaded</strong> to any server operated
          for this site.
        </li>
        <li>
          Files are held in your browser&apos;s memory only while you use a tool. They are not written to localStorage, cookies or any other
          storage.
        </li>
        <li>Temporary preview links are released when you reset a tool or leave the page. Closing the tab clears everything.</li>
        <li>Downloads are created on your device and saved by your browser like any other download.</li>
      </ul>
      <h2>Hosting</h2>
      <p>
        The site is a set of static files hosted on GitHub Pages. Like any web host, GitHub may process technical information such as your
        IP address when your browser requests a page, for security and operations. This is handled under GitHub&apos;s own privacy
        statement. Your files are never part of these requests.
      </p>
      <h2>Analytics</h2>
      {analyticsEnabled ? (
        <p>
          The site uses GoatCounter, a privacy-friendly analytics service that doesn&apos;t use cookies. It records page views and simple
          usage events such as “tool opened” or “download clicked”. It never receives file names, file contents or anything you type.
        </p>
      ) : (
        <p>The site currently does not use any analytics or tracking.</p>
      )}
      <h2>Cookies</h2>
      <p>The site does not set cookies. See the Cookie Policy for details.</p>
      <h2>Fonts and third parties</h2>
      <p>Fonts and all scripts are served from the site itself. No advertising networks are loaded.</p>
      <h2>Children</h2>
      <p>The site doesn&apos;t collect personal information from anyone, including children.</p>
      <h2>Changes</h2>
      <p>If this policy changes, the updated version will be posted on this page with a new date.</p>
      <h2>Contact</h2>
      <p>Questions about this policy can be sent through the Contact page.</p>
    </LegalPage>
  );
}
