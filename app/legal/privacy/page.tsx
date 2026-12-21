import type { Metadata } from "next";
import { LegalPage, entity } from "@/components/ui/LegalPage";
import { site } from "@/lib/site";

export const metadata: Metadata = { title: "Privacy Policy" };

export default function PrivacyPage() {
  return (
    <LegalPage title="Privacy Policy">
      <p>
        This Privacy Policy explains how {entity} (&quot;{site.name},&quot; &quot;we,&quot; &quot;us&quot;) collects, uses,
        shares and protects personal information when you visit {site.url} or submit a request through it. It includes
        our privacy notice under the Gramm-Leach-Bliley Act (GLBA) and disclosures for California residents.
      </p>

      <h2>Facts: what we do with your personal information</h2>
      <p>
        <strong>Why?</strong> Financial companies choose how they share your personal information. Federal law gives
        consumers the right to limit some but not all sharing. Federal law also requires us to tell you how we collect,
        share and protect your personal information. Please read this notice carefully.
      </p>
      <p>
        <strong>What?</strong> The types of personal information we collect and share depend on the product or service you
        request. This information can include: your name, contact details and address; Social Security number and date of
        birth; income and employment information; credit history and credit scores; and bank account information.
      </p>
      <table>
        <thead>
          <tr><th>Reasons we can share your personal information</th><th>Do we share?</th><th>Can you limit this sharing?</th></tr>
        </thead>
        <tbody>
          <tr><td>For our everyday business purposes — to process your request, verify your identity, respond to court orders and legal investigations, or report to credit bureaus</td><td>Yes</td><td>No</td></tr>
          <tr><td>To lenders and funding partners to evaluate and fulfil your request{site.businessModel === "broker" ? " (only with your authorization)" : ""}</td><td>{site.businessModel === "broker" ? "Yes" : "No"}</td><td>No — but you choose whether to submit a request</td></tr>
          <tr><td>For our marketing purposes — to offer our products and services to you</td><td>Yes</td><td>Yes</td></tr>
          <tr><td>For joint marketing with other financial companies</td><td>No</td><td>We don&apos;t share</td></tr>
          <tr><td>For our affiliates&apos; everyday business purposes — information about your creditworthiness</td><td>No</td><td>We don&apos;t share</td></tr>
          <tr><td>For non-affiliates to market to you</td><td>No</td><td>We don&apos;t share</td></tr>
        </tbody>
      </table>
      <p>
        <strong>To limit our sharing</strong> for marketing, email {site.email.contact} with the subject &quot;Opt out.&quot;
        If you are a new customer, we can begin sharing your information 30 days from the date we sent this notice. When you
        are no longer our customer, we continue to share your information as described in this notice.
      </p>

      <h2>Information we collect</h2>
      <ul>
        <li><strong>Information you provide:</strong> name, email, phone number, home address, date of birth, Social Security number, income, employment, housing, loan purpose and amount, bank account details (only on the Bank Authorization page), and messages you send us.</li>
        <li><strong>Information from third parties:</strong> with your written authorization, consumer reports and credit scores from consumer reporting agencies, and identity-verification and fraud-prevention data.</li>
        <li><strong>Technical information:</strong> IP address, browser type, device information and pages visited, used to secure the site and prevent fraud. We do not use third-party advertising cookies.</li>
      </ul>

      <h2>How we use information</h2>
      <ul>
        <li>To process and respond to your pre-qualification request, application or inquiry;</li>
        <li>To verify your identity and help prevent fraud, as required by the USA PATRIOT Act&apos;s Customer Identification Program rules where applicable;</li>
        <li>To review your credit information with your authorization under the Fair Credit Reporting Act;</li>
        <li>To communicate with you about your request, including by phone, email and — only if you consent — text message;</li>
        <li>To comply with law, regulation, legal process and record-keeping obligations;</li>
        <li>To maintain and improve the security and performance of our website.</li>
      </ul>
      <p>We do not sell your personal information, and we never sell your Social Security number or bank account information.</p>

      <h2>How we protect information</h2>
      <p>
        We use administrative, technical and physical safeguards designed to comply with the FTC Safeguards Rule, including
        TLS encryption for all connections, AES-256-GCM field-level encryption for Social Security numbers, dates of birth,
        and bank routing and account numbers, access restricted to authorized personnel on a need-to-know basis, and
        logging and monitoring. See <a href="/legal/security">Security &amp; Encryption</a> for details. No method of
        transmission or storage is completely secure, but we work hard to protect your information.
      </p>

      <h2>How long we keep information</h2>
      <p>
        We keep application records for at least 25 months after we notify you of action taken, as required by the Equal
        Credit Opportunity Act (Regulation B), and bank authorizations for two years after they end, as required by the
        Nacha Operating Rules. After required retention periods, records are deleted or de-identified.
      </p>

      <h2 id="choices">Your choices</h2>
      <ul>
        <li>You may opt out of marketing emails using the unsubscribe link or by contacting us.</li>
        <li>You may opt out of text messages at any time by replying STOP.</li>
        <li>
          Consistent with the Telephone Consumer Protection Act (TCPA), we only call or text you using automated technology
          if you have given your consent. Consent is optional and is never a condition of applying.
        </li>
        <li>You may request access to, correction of, or deletion of your personal information, subject to legal retention requirements.</li>
      </ul>

      <h2 id="california">California residents</h2>
      <p>
        Under the California Consumer Privacy Act as amended by the California Privacy Rights Act (CCPA), California residents
        have the right to know what personal information we collect, use and disclose; to request deletion; to request
        correction; to limit the use of sensitive personal information; and to opt out of the sale or sharing of personal
        information. <strong>We do not sell or share personal information</strong> for cross-context behavioral advertising.
        Information we collect that is subject to the GLBA is exempt from certain CCPA requirements. We will not discriminate
        against you for exercising your rights. To submit a request, email {site.email.contact} with the subject
        &quot;California Privacy Request.&quot; We will verify your identity before responding, and you may use an
        authorized agent.
      </p>

      <h2>Other state privacy rights</h2>
      <p>
        Residents of other states with consumer privacy laws may have similar rights. Contact us to exercise them. Vermont
        and other state residents: we do not share your information with non-affiliates except as permitted by law.
      </p>

      <h2>Maps</h2>
      <p>
        Our contact section shows our office location using an embedded Google Maps view. When the map loads, Google may
        receive your IP address and browser information under the{" "}
        <a href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer">Google Privacy Policy</a>.
        The map is not shown on our application form, and no application information is shared with Google.
      </p>

      <h2>Children</h2>
      <p>Our services are intended only for adults 18 years or older. We do not knowingly collect information from children under 13.</p>

      <h2>Changes to this policy</h2>
      <p>We may update this policy. We will post the updated version with a new &quot;Last updated&quot; date and, where required, notify you.</p>

      <h2>Contact us</h2>
      <p>
        Questions about this policy: {site.email.contact}
        {site.address ? <><br />{site.address}</> : null}
        {site.phone ? <><br />{site.phone}</> : null}
      </p>
    </LegalPage>
  );
}
