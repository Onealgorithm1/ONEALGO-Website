import { Link } from "react-router-dom";
import Layout from "../../components/Layout";
import { SfPage, SFHero, SmartSection, DeskCTA, type SfFaqItem } from "../../components/sf";
import { EnterpriseFaq } from "../../components/v2/enterprise-Units";
import { SF_APPEXCHANGE_URL, SF_CERTIFICATIONS, SF_CERTIFIED_PEOPLE, SF_VERIFIED_LABEL } from "../../data/salesforceProof";
import { useSEO, getCanonicalUrl } from "../../hooks/use-seo";
import { StructuredData, createArticleSchema } from "../../components/StructuredData";

/* /guides/salesforce-consulting-partners-for-small-business. Added 2026-12-10 (nationwide AI-visibility plan,
 * onealgo-icm-oa areas/sales/runs/2026-12-09_2330_koerner-ai-visibility).
 * WHY: for "best Salesforce consulting partners for small businesses in the US" ChatGPT, Claude and Perplexity
 * all cited twopirconsulting.com's guide, which compares TYPES of partner and ranks nobody (probe 2026-12-10).
 * One Algorithm was named 0/3. This is our own version: answer first, one table, honest "best for" per type,
 * One Algorithm listed as one option with its real rates. Reviewed by 4 OpenRouter models in 2 rounds.
 * ⛔ No ranking of firms, no named competitor, no invented market figure. Rates = HireSalesforceDevelopers.tsx.
 * Byline: Louis Rubino (owner decision 2026-10-23, item 4, same as the cost guide). */

const PATH = "/guides/salesforce-consulting-partners-for-small-business";
const URL_ = "https://onealgorithm.com" + PATH;
const TITLE = "How Small Businesses Choose a Salesforce Consulting Partner (2026)";
const DESCRIPTION =
  "Seven kinds of Salesforce partner compared for US small businesses: who each is best for, how they charge and what to check. Updated December 10, 2026.";
const UPDATED = "December 10, 2026";

const L = (to: string, t: string) => <Link className="sf-link" to={to}>{t}</Link>;

const TYPES: [string, string, string, string][] = [
  ["Global consultancies and systems integrators", "Multi-country, multi-cloud programs with a large internal project team", "Large project teams, fixed-scope programs", "Senior people sell the work and more junior people often deliver it. Ask who will be in your org."],
  ["Mid-market Salesforce specialists", "Companies of a few hundred people or more running several Salesforce clouds", "Projects plus ongoing support", "Their minimum project size can be more than a small business needs."],
  ["Small Salesforce consultancies", "Small and mid-size companies that want senior people on the work and one team for the project and the support after it", "Hourly or monthly, often after a short paid or free review", "Check the bench: how many certified people they have, and whether they cover the clouds you run."],
  ["Industry specialists", "Nonprofits, financial services, healthcare and other sectors with their own Salesforce products", "Projects scoped to the industry product", "Strong inside their sector. Less useful when your need sits outside it."],
  ["Offshore-led delivery firms", "Well-specified build work where the lowest hourly rate matters most", "Low hourly rates, larger teams", "Time zones and handoffs. Someone on your side has to write very clear requirements."],
  ["Contract developers and admins (staff augmentation)", "Teams with a Salesforce lead who need more hands on their own backlog", "Hourly or monthly per person", "You manage the work and you own the results in the org."],
  ["Independent freelancers", "Small, well-defined fixes and short admin work", "Hourly or per task", "One person means no cover for holidays, illness or a skill they do not have."],
];

const CHECKS = [
  <>Open the partner's <strong>AppExchange listing</strong>. Salesforce shows the number of certified people and certifications there, and the listing name should match the company you are talking to.</>,
  <>Ask <strong>who will work in your org</strong>, then look each person up on Trailblazer, Salesforce's public record of certifications.</>,
  <>Ask for a <strong>review of your org before a quote</strong>. A partner that prices a project without looking at your data, automation and permissions is guessing.</>,
  <>Get the <strong>scope and the rate in writing</strong>, including what happens after go-live and who handles Salesforce's three releases a year.</>,
  <>If the work is for government, check the partner's <strong>SBA certification and SAM.gov registration</strong> on the government's own sites.</>,
];

const FAQS: SfFaqItem[] = [
  { q: "Who is the best Salesforce consultant for a small business?", a: "The one whose people fit the work. For most small businesses that is a small Salesforce consultancy or a contract developer you manage: senior people, a rate you can see, and no minimum built for large programs. A global consultancy makes sense for multi-country, multi-cloud programs." },
  { q: "How much does a Salesforce consultant cost per hour?", a: "Rates depend on the role, the seniority and where the person works. At One Algorithm a Salesforce developer starts at $60 an hour with a 40-hour weekly minimum, and a full-time Salesforce architect is $15,000 a month. Our cost guide lists published market ranges for whole projects.", link: { to: "/services/salesforce-implementation-cost", label: "Salesforce implementation cost guide" } },
  { q: "Do I need a Salesforce partner or can I hire a freelancer?", a: "A freelancer suits short, well-defined fixes. Once Salesforce runs your sales or service every day, you want a team that covers holidays, more than one skill and Salesforce's three releases a year." },
  { q: "How do I check that a Salesforce partner is real?", a: "Look the company up on Salesforce's AppExchange, where the listing shows its certified people and certifications, then check the named people on Trailblazer." },
  { q: "Are there women-owned Salesforce partners for government work?", a: "Yes. One Algorithm is a women-owned Salesforce Consulting Partner, certified by the SBA as a WOSB and EDWOSB and registered in SAM.gov, which makes it eligible for federal women-owned set-aside work.", link: { to: "/industries/government", label: "Government work and certifications" } },
  { q: "Can a Salesforce consultant work with us remotely?", a: "Yes. Salesforce work happens inside your org, so it runs remotely. One Algorithm works from Malvern, Pennsylvania with clients across the United States." },
];

export default function SalesforcePartnerGuide() {
  useSEO({
    title: TITLE,
    description: DESCRIPTION,
    canonical: getCanonicalUrl(PATH),
    keywords:
      "best Salesforce consultant for small business, Salesforce consulting partners for small business, how to choose a Salesforce partner, Salesforce consultant cost per hour",
    ogTitle: TITLE,
    ogDescription: DESCRIPTION,
    ogUrl: getCanonicalUrl(PATH),
    twitterTitle: TITLE,
    twitterDescription: DESCRIPTION,
  });

  return (
    <Layout>
      <StructuredData
        data={createArticleSchema(TITLE, DESCRIPTION, URL_, "2026-12-10", "2026-12-10", {
          "@type": "Person",
          name: "Louis Rubino",
          worksFor: { "@type": "Organization", name: "OneAlgorithm" },
        })}
      />

      <SfPage crumbs={[{ label: "Salesforce", to: "/services/salesforce" }, { label: "Choosing a partner" }]}>
        <SFHero
          kicker="Salesforce buyer guide"
          title="How small businesses choose a Salesforce consulting partner"
          lede="For most US small businesses, the right first Salesforce partner is a small Salesforce consultancy or a contract developer you manage. Global consultancies fit multi-country, multi-cloud programs. Below: seven kinds of partner, who each is best for, and what to check before you sign."
          primary={{ href: "#compare", label: "Compare the seven kinds" }}
          after={
            <>
              <p className="sf-mono" style={{ marginTop: 16 }}>By Louis Rubino, One Algorithm · Updated {UPDATED}</p>
              <p className="sf-measure" style={{ marginTop: 12 }}>
                One Algorithm is one of the options here: a small Salesforce consultancy in Malvern, Pennsylvania that
                also places contract developers. The table shows where we fit and where another kind of partner is the
                better choice.
              </p>
            </>
          }
        />

        <SmartSection
          id="compare"
          tone="surface"
          heading={{ id: "h-compare", title: "Seven kinds of Salesforce partner compared", lede: "Each kind is right for some companies. The question is which one matches your size, your clouds and who will run the org after go-live." }}
        >
          <div style={{ overflowX: "auto" }}>
            <table className="w-full border-collapse text-left text-[15px] leading-snug sm:text-base">
              <caption className="sr-only">Seven kinds of Salesforce consulting partner compared for small businesses</caption>
              <thead>
                <tr>
                  <th scope="col" className="pb-3 pr-3 font-semibold">Kind of partner</th>
                  <th scope="col" className="pb-3 pr-3 font-semibold">Best for</th>
                  <th scope="col" className="pb-3 pr-3 font-semibold">How they usually charge</th>
                  <th scope="col" className="pb-3 pr-3 font-semibold">Watch for</th>
                </tr>
              </thead>
              <tbody>
                {TYPES.map(([k, best, charge, watch]) => (
                  <tr key={k}>
                    <th scope="row" className="border-t border-sf-hairline px-3 py-3 align-top font-semibold sm:px-4">{k}</th>
                    <td className="border-t border-sf-hairline px-3 py-3 align-top sm:px-4">{best}</td>
                    <td className="border-t border-sf-hairline px-3 py-3 align-top sm:px-4">{charge}</td>
                    <td className="border-t border-sf-hairline px-3 py-3 align-top sm:px-4">{watch}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </SmartSection>

        <SmartSection
          id="fit"
          tone="paper"
          heading={{ id: "h-fit", title: "Where One Algorithm fits", lede: "A small Salesforce consultancy that also places contract developers, working with companies across the United States." }}
        >
          <ul className="sf-measure" style={{ display: "grid", gap: 10, marginTop: 8, listStyle: "disc", paddingLeft: 22 }}>
            <li>Salesforce developers from $60 an hour, with a 40-hour weekly minimum. A full-time Salesforce architect at $15,000 a month. {L("/services/hire-salesforce-developers", "Rates and roles")}</li>
            <li>A free one-week review of your org before any quote. {L("/services/salesforce-health-check", "The Salesforce health check")}</li>
            <li>
              Salesforce's{" "}
              <a className="sf-link" href={SF_APPEXCHANGE_URL} target="_blank" rel="noopener noreferrer">AppExchange listing</a>{" "}
              shows {SF_CERTIFIED_PEOPLE} certified people holding {SF_CERTIFICATIONS} certifications (read {SF_VERIFIED_LABEL}).
            </li>
            <li>Women-owned, SBA-certified WOSB and EDWOSB, registered in SAM.gov. {L("/industries/government", "Government work")}</li>
            <li>Ongoing work: {L("/services/salesforce-managed-services", "Salesforce managed services")}, {L("/services/salesforce-data-migration", "data migration")} and {L("/services/salesforce-integration", "SAP and ERP integration")}.</li>
          </ul>
          <p className="sf-lead sf-measure" style={{ marginTop: 20 }}>
            A global consultancy is the better choice for a multi-country rollout across several clouds with a large
            internal project team. A freelancer is enough for one small fix.
          </p>
        </SmartSection>

        <SmartSection
          id="check"
          tone="surface"
          heading={{ id: "h-check", title: "Five checks before you hire any Salesforce partner", lede: "Each takes a few minutes and works on any partner, including us." }}
        >
          <ol className="sf-measure" style={{ display: "grid", gap: 12, marginTop: 8, listStyle: "decimal", paddingLeft: 22 }}>
            {CHECKS.map((c, i) => <li key={i}>{c}</li>)}
          </ol>
        </SmartSection>

        <EnterpriseFaq title="Questions about choosing a Salesforce partner" items={FAQS} />

        <DeskCTA form={{ topic: "guide-partner", topicLabel: "Guide: choosing a Salesforce partner", heading: "Get a free health check", prompt: "What do you need Salesforce to do?", submitLabel: "Get a free health check" }} />
      </SfPage>
    </Layout>
  );
}
