import type { Metadata } from "next";
import { LegalPage, entity } from "@/components/ui/LegalPage";
import { site } from "@/lib/site";

export const metadata: Metadata = { title: "Lending Disclosures" };

export default function DisclosuresPage() {
  return (
    <LegalPage title="Lending Disclosures">
      <h2>About {site.name}</h2>
      <p>
        {entity} is a private company.{" "}
        {site.businessModel === "broker"
          ? `${site.name} is not a lender and does not make credit decisions. With your authorization, we may share your request with lenders and funding partners, who make their own credit decisions, set their own rates, fees and terms, and we may receive compensation from them.`
          : `${site.name} makes credit decisions under its own underwriting criteria.`}{" "}
        {site.name} is not a bank and is not a government agency. It is not affiliated with, endorsed by or acting on behalf
        of the United States government or any federal or state agency.
      </p>

      {(site.nmls || site.stateLicenses.length > 0) && (
        <>
          <h2>Licensing</h2>
          {site.nmls && <p>NMLS ID: {site.nmls} (<a href="https://www.nmlsconsumeraccess.org/" rel="noopener noreferrer" target="_blank">NMLS Consumer Access</a>)</p>}
          {site.stateLicenses.length > 0 && (
            <table>
              <thead><tr><th>State</th><th>License</th></tr></thead>
              <tbody>{site.stateLicenses.map((l) => <tr key={l.state}><td>{l.state}</td><td>{l.license}</td></tr>)}</tbody>
            </table>
          )}
        </>
      )}

      <h2>No guarantee of approval</h2>
      <p>
        Submitting a pre-qualification request or application does not guarantee approval or any particular loan amount,
        rate or term. Pre-qualification is an estimate based on the information you provide and a soft credit inquiry; it is
        not a commitment to lend. Final approval is subject to verification of your identity, income and other information,
        and to underwriting. Not all applicants will qualify. Products are not available in all states.
      </p>

      <h2>Rates, fees and terms</h2>
      <p>
        Any offer will include, before you are obligated, the disclosures required by the Truth in Lending Act and Regulation
        Z, including the Annual Percentage Rate (APR), finance charge, amount financed, total of payments and payment
        schedule. The APR is the cost of your credit as a yearly rate. Review these disclosures carefully and compare offers.
        Late or missed payments may result in fees and negative credit reporting.
      </p>

      <h2>Credit inquiries</h2>
      <p>
        Pre-qualification uses a soft credit inquiry, which does not affect your credit score. If you choose to proceed with a
        specific loan, the lender may obtain your full credit report through a hard inquiry, which may affect your credit
        score. If you are denied credit or offered less favorable terms based on your credit report, you will receive an
        adverse action notice explaining your rights under the Fair Credit Reporting Act, including your right to a free copy
        of your report from the consumer reporting agency used.
      </p>

      <h2>Equal Credit Opportunity Act notice</h2>
      <p>
        The federal Equal Credit Opportunity Act prohibits creditors from discriminating against credit applicants on the
        basis of race, color, religion, national origin, sex (including sexual orientation and gender identity), marital
        status, age (provided the applicant has the capacity to enter into a binding contract); because all or part of the
        applicant&apos;s income derives from any public assistance program; or because the applicant has in good faith
        exercised any right under the Consumer Credit Protection Act. The federal agency that administers compliance with
        this law is the Consumer Financial Protection Bureau, 1700 G Street NW, Washington, DC 20552.
      </p>
      <p>
        You need not disclose income from alimony, child support or separate maintenance payments if you do not wish to have
        it considered as a basis for repaying an obligation.
      </p>

      <h2>Military Lending Act</h2>
      <p>
        Federal law provides important protections to members of the Armed Forces and their dependents relating to
        extensions of consumer credit. In general, the cost of consumer credit to a member of the Armed Forces and his or her
        dependent may not exceed an annual percentage rate of 36 percent. This rate must include, as applicable to the
        credit transaction or account: the costs associated with credit insurance premiums; fees for ancillary products sold
        in connection with the credit transaction; any application fee charged (other than certain application fees for
        specified credit transactions or accounts); and any participation fee charged (other than certain participation fees
        for a credit card account).
      </p>

      <h2>USA PATRIOT Act notice</h2>
      <p>
        <strong>Important information about procedures for opening a new account:</strong> To help the government fight the
        funding of terrorism and money laundering activities, federal law requires financial institutions to obtain, verify
        and record information that identifies each person who opens an account. What this means for you: when you apply, we
        will ask for your name, address, date of birth and other information that will allow us to identify you. We may also
        ask to see your driver&apos;s license or other identifying documents.
      </p>

      <h2>Electronic funds transfers</h2>
      <p>
        You are not required to authorize automatic electronic payments as a condition of obtaining credit. If you do, your
        authorization is governed by the Electronic Fund Transfer Act and Regulation E, and you may revoke it as described in
        the authorization.
      </p>

      <h2>Consumer complaints</h2>
      <p>
        We want to resolve any concern you have. Email {site.email.contact} with the subject &quot;Complaint.&quot; You may
        also submit a complaint to the Consumer Financial Protection Bureau at consumerfinance.gov/complaint or to your
        state&apos;s financial regulator or attorney general.
      </p>
    </LegalPage>
  );
}
