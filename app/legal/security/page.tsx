import type { Metadata } from "next";
import { LegalPage } from "@/components/ui/LegalPage";
import { site } from "@/lib/site";
import { ComplianceBadgeGrid } from "@/components/ui/ComplianceBadges";

export const metadata: Metadata = { title: "Security & Encryption" };

export default function SecurityPage() {
  return (
    <LegalPage title="Security & Encryption" intro="How we protect the information you share with us.">
      <p>
        Protecting your information is fundamental to how {site.name} is built. This page describes the safeguards in our
        information security program, which is designed to meet the FTC Standards for Safeguarding Customer Information
        (Safeguards Rule, 16 CFR Part 314).
      </p>

      <div className="my-10">
        <ComplianceBadgeGrid narrow />
      </div>

      <h2>Encryption in transit</h2>
      <ul>
        <li>Every page and form submission is served only over HTTPS using TLS 1.2 or higher.</li>
        <li>HTTP Strict Transport Security (HSTS) instructs browsers to never connect to us without encryption.</li>
      </ul>

      <h2>Encryption at rest</h2>
      <ul>
        <li>Social Security numbers, dates of birth, bank routing numbers and bank account numbers are encrypted on our servers with <strong>AES-256-GCM</strong> authenticated encryption <em>before</em> they are written to our database.</li>
        <li>Encryption keys are stored separately from the data, in our hosting provider&apos;s secret manager, and are never exposed to the browser.</li>
        <li>For matching and fraud prevention we use keyed one-way hashes (HMAC-SHA-256), so full numbers do not need to be decrypted.</li>
        <li>Our database storage is additionally encrypted at rest by the database provider.</li>
        <li>On the website and in emails, only the last four digits of an SSN or account number are ever shown, and full numbers are never included in emails.</li>
        <li>Full details can be viewed only by authorized {site.name} staff in a password-protected internal portal. Sessions expire automatically, sign-in attempts are rate-limited, and access is logged.</li>
      </ul>

      <h2>Access control</h2>
      <ul>
        <li>Database tables use row-level security with no public access; only our server can write submissions.</li>
        <li>Staff access to customer data is limited to those who need it to service your request, protected by unique sign-in credentials, rate-limited sign-in and automatic session expiry, and logged.</li>
        <li>We review access rights regularly and remove them promptly when no longer needed.</li>
      </ul>

      <h2>Application security</h2>
      <ul>
        <li>A strict Content Security Policy with per-request nonces helps prevent cross-site scripting.</li>
        <li>Clickjacking protection, MIME-sniffing protection and a restrictive Permissions Policy on every page.</li>
        <li>Every submission is validated on the server, origin-checked and rate-limited to prevent abuse.</li>
        <li>Error messages and logs never contain the sensitive information you submit.</li>
        <li>We do not use third-party advertising or tracking scripts on our forms.</li>
      </ul>

      <h2>Data minimization &amp; retention</h2>
      <p>
        We collect only the information needed to evaluate your request and comply with law, and we delete or de-identify it
        once legal retention periods end. See our <a href="/legal/privacy">Privacy Policy</a>.
      </p>

      <h2>Incident response</h2>
      <p>
        We maintain a written incident response plan. If a security event involving your information occurs, we will notify
        you and regulators as required by applicable law, including the FTC Safeguards Rule notification requirement.
      </p>

      <h2>Compliant bank &amp; credit verification</h2>
      <p>{site.compliance.statement}</p>
      <ul>
        <li>Bank details are checked for valid ABA routing format and, where a verification provider is configured, validated as an open account in your name.</li>
        <li>Credit information is obtained through a soft inquiry with your written authorization under the FCRA.</li>
      </ul>

      <h2>Protecting yourself from fraud</h2>
      <ul>
        <li>Our emails come only from <strong>@cashadvanceamerica.site</strong>. Check the address before you respond.</li>
        <li>Always confirm the address bar shows <strong>https://www.cashadvanceamerica.site</strong> before entering information.</li>
      </ul>

      <h2>Report a security concern</h2>
      <p>
        If you believe your information has been misused, or you&apos;ve found a security vulnerability, email{" "}
        {site.email.contact} with the subject &quot;Security.&quot; Please do not include sensitive personal information in
        your email. We appreciate responsible disclosure.
      </p>
    </LegalPage>
  );
}
