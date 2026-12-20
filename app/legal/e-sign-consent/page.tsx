import type { Metadata } from "next";
import { LegalPage, entity } from "@/components/ui/LegalPage";
import { site } from "@/lib/site";

export const metadata: Metadata = { title: "E-Sign Consent" };

export default function ESignPage() {
  return (
    <LegalPage title="Consent to Electronic Records and Signatures">
      <p>
        This disclosure is provided under the Electronic Signatures in Global and National Commerce Act (E-SIGN Act). Please
        read it carefully and keep a copy for your records.
      </p>
      <h2>1. Scope of consent</h2>
      <p>
        You agree that {entity} and, where applicable, its lending partners may provide you with all communications,
        disclosures, notices, agreements, authorizations and records (&quot;Records&quot;) related to your request
        electronically — including privacy notices, credit-related notices, adverse action notices and loan documents — and
        that you may sign Records electronically. Your typed name has the same legal effect as a handwritten signature.
      </p>
      <h2>2. How Records are delivered</h2>
      <p>Records may be displayed on our website, sent to the email address you provide, or made available for download.</p>
      <h2>3. Paper copies</h2>
      <p>
        You may request a paper copy of any Record at no charge by emailing {site.email.contact} within 180 days of the date
        it was provided.
      </p>
      <h2>4. Withdrawing consent</h2>
      <p>
        You may withdraw your consent at any time by emailing {site.email.contact}. Withdrawal does not affect the validity
        of Records provided or signed before it takes effect. If you withdraw consent before your request is complete, we may
        be unable to continue processing it electronically.
      </p>
      <h2>5. Updating your contact information</h2>
      <p>You agree to keep your email address current by notifying us at {site.email.contact}.</p>
      <h2>6. Hardware and software requirements</h2>
      <ul>
        <li>A current version of Chrome, Safari, Edge or Firefox with JavaScript and cookies enabled;</li>
        <li>An active email account and internet connection;</li>
        <li>Software capable of viewing PDF files; and</li>
        <li>Sufficient storage to save Records or a printer to print them.</li>
      </ul>
      <p>We will notify you if these requirements change in a way that creates a material risk you cannot access Records.</p>
      <h2>7. Confirmation</h2>
      <p>
        By checking the E-Sign consent box, you confirm that you can access and retain Records as described above and that you
        consent to electronic Records and signatures.
      </p>
    </LegalPage>
  );
}
