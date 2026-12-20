import type { Metadata } from "next";
import { LegalPage, entity } from "@/components/ui/LegalPage";
import { site } from "@/lib/site";

export const metadata: Metadata = { title: "Credit Authorization" };

export default function CreditAuthPage() {
  return (
    <LegalPage title="Credit Report Authorization">
      <p>
        When you check the credit authorization box on a {site.name} form, you are providing &quot;written
        instructions&quot; under the Fair Credit Reporting Act (FCRA), 15 U.S.C. § 1681b(a)(2).
      </p>
      <h2>What you authorize</h2>
      <p>
        You authorize {entity}
        {site.businessModel === "broker" ? " and the lenders and funding partners with whom your request is shared" : ""} to
        obtain your consumer credit report, credit scores and related information from one or more consumer reporting
        agencies (such as Equifax, Experian or TransUnion) and from identity-verification providers, in order to:
      </p>
      <ul>
        <li>verify your identity and help prevent fraud;</li>
        <li>evaluate your pre-qualification request or application; and</li>
        <li>if you obtain a loan, service, review or collect your account as permitted by law.</li>
      </ul>
      <h2>Soft and hard inquiries</h2>
      <p>
        Pre-qualification is performed with a <strong>soft inquiry</strong>, which is visible only to you and does not affect
        your credit score. A <strong>hard inquiry</strong>, which may affect your score, may be made only if you choose to
        proceed with a specific loan offer, and you will be informed before it happens.
      </p>
      <h2>Your rights</h2>
      <ul>
        <li>You are entitled to a free copy of your credit report from each nationwide consumer reporting agency — visit AnnualCreditReport.com.</li>
        <li>If action is taken against you based on your credit report, you will receive an adverse action notice with the name of the reporting agency and your right to dispute inaccurate information.</li>
        <li>You may review the CFPB&apos;s &quot;A Summary of Your Rights Under the Fair Credit Reporting Act&quot; at consumerfinance.gov.</li>
      </ul>
      <h2>Duration and withdrawal</h2>
      <p>
        This authorization applies to your current request. You may withdraw it for future inquiries by emailing{" "}
        {site.email.contact}; withdrawal does not affect inquiries already made.
      </p>
    </LegalPage>
  );
}
