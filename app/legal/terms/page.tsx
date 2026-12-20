import type { Metadata } from "next";
import { LegalPage, entity } from "@/components/ui/LegalPage";
import { site } from "@/lib/site";

export const metadata: Metadata = { title: "Terms of Use" };

export default function TermsPage() {
  return (
    <LegalPage title="Terms of Use">
      <p>
        These Terms of Use (&quot;Terms&quot;) govern your use of {site.url} (the &quot;Site&quot;), operated by {entity}.
        By using the Site or submitting a request, you agree to these Terms and to our <a href="/legal/privacy">Privacy Policy</a>.
        If you do not agree, do not use the Site.
      </p>

      <h2>1. Eligibility</h2>
      <p>You must be at least 18 years old (or the age of majority in your state), a U.S. resident, and legally able to enter into contracts to use the Site or submit a request.</p>

      <h2>2. Nature of our service</h2>
      <p>
        {site.businessModel === "broker"
          ? `${site.name} is not a lender, does not make credit decisions and does not guarantee that you will receive an offer. We help you explore financing options and, with your authorization, may share your information with lenders and funding partners, who make their own decisions under their own criteria and provide their own terms.`
          : `${site.name} evaluates requests under its own underwriting criteria.`}{" "}
        Submitting a pre-qualification request or application does not guarantee approval, a particular rate, amount or
        term. Pre-qualification is not a commitment to lend. Any offer is subject to verification, final underwriting and
        a written loan agreement containing all required disclosures.
      </p>

      <h2>3. Your information</h2>
      <p>
        You agree to provide information that is true, accurate, current and complete, and to submit information only about
        yourself. Providing false information on a credit application may violate federal and state law. You authorize us
        to verify the information you provide, including through consumer reporting agencies when you give the separate
        <a href="/legal/credit-authorization"> Credit Authorization</a>.
      </p>

      <h2>4. Electronic communications and signatures</h2>
      <p>
        By agreeing to the <a href="/legal/e-sign-consent">E-Sign Consent</a>, you agree that disclosures, notices and
        records may be provided electronically and that your typed name is your legally binding electronic signature under
        the federal E-SIGN Act and applicable state law.
      </p>

      <h2>5. Calls and text messages</h2>
      <p>
        If you separately consent, we may contact you by phone and text, including with automated technology, at the number
        you provide. Consent is not a condition of any loan or service. Reply STOP to opt out of texts. Message and data rates
        may apply. You agree to notify us if your number changes.
      </p>

      <h2>6. Loan costs</h2>
      <p>
        The costs and terms of any loan, including the annual percentage rate (APR) and finance charges, are disclosed in your loan agreement
        before you accept it, as required by the Truth in Lending Act and other applicable federal and state law.
      </p>

      <h2>7. Acceptable use</h2>
      <ul>
        <li>Do not submit information about another person without their authorization.</li>
        <li>Do not attempt to gain unauthorized access to the Site, its systems or data, or interfere with its security.</li>
        <li>Do not use bots, scrapers or automated means to access or submit forms.</li>
        <li>Do not use the Site for any unlawful, fraudulent or deceptive purpose.</li>
      </ul>

      <h2>8. Intellectual property</h2>
      <p>The Site, including the {site.name} name, eagle logo, design, text and graphics, is owned by {entity} and protected by law. You may not use them without our written permission.</p>

      <h2>9. Third-party sites</h2>
      <p>The Site may link to third-party websites. We are not responsible for their content, policies or practices.</p>

      <h2>10. Disclaimers</h2>
      <p>
        Information on the Site is for general educational purposes and is not financial, legal or tax advice. THE SITE IS
        PROVIDED &quot;AS IS&quot; AND &quot;AS AVAILABLE&quot; WITHOUT WARRANTIES OF ANY KIND, TO THE FULLEST EXTENT
        PERMITTED BY LAW.
      </p>

      <h2>11. Limitation of liability</h2>
      <p>
        TO THE FULLEST EXTENT PERMITTED BY LAW, {entity.toUpperCase()} WILL NOT BE LIABLE FOR ANY INDIRECT, INCIDENTAL,
        SPECIAL, CONSEQUENTIAL OR PUNITIVE DAMAGES ARISING FROM YOUR USE OF THE SITE. Nothing in these Terms limits any
        right you have under applicable consumer protection law that cannot be waived.
      </p>

      <h2>12. Changes and termination</h2>
      <p>We may update these Terms by posting a new version with a new date. We may suspend access to the Site to protect its security or comply with law.</p>

      <h2>13. Governing law</h2>
      <p>These Terms are governed by applicable federal law and the laws of the state in which {entity} is organized, without regard to conflict-of-laws rules, except where the law of your state of residence requires otherwise.</p>

      <h2>14. Contact</h2>
      <p>{site.email.contact}{site.address ? <><br />{site.address}</> : null}</p>
    </LegalPage>
  );
}
