import { email, permit, permitStatus } from "../data/corporate";
import { ContentSections, PageHero, RouteLink, SectionHeader } from "../components/PageParts";
import { Icon } from "../components/Icon";

export default function CompliancePage() {
  const documents = [
    ["Mineral Dealer’s Permit", "Request an approved, redacted public copy."],
    ["Certificate of Incorporation", "Request a copy for company verification."],
    ["KRA PIN Certificate", "Request through a confirmed compliance channel; not available as a public download."],
    ["Company Profile", "Request the approved company profile."],
  ];
  return <><PageHero eyebrow="Legal & regulatory" title="Compliance, Licensing & Verification" intro="Review the mineral dealing permit details, what the permit covers, and what must be verified separately." />
    <section className="section shell">
      <div className="grid items-start gap-8 lg:grid-cols-[1.2fr_0.8fr]">
        <div className="border border-[#ddd7ca]"><div className="bg-[#f5f2ea] p-5 sm:p-7"><img className="regulatory-logo" src={`${import.meta.env.BASE_URL}brand/aurex-lockup-horizontal-navy.svg`} alt="AUREX Laboratories" /><p className="eyebrow">Republic of Kenya</p><h2>Mineral Dealer’s Permit</h2><span className="status status-pending">{permitStatus()}</span></div><dl>{permit.map(([label, value]) => <div key={label} className="grid gap-1 border-t border-[#e5dfd3] px-5 py-3 sm:grid-cols-[0.8fr_1.2fr] sm:gap-4 sm:px-7"><dt className="font-semibold">{label}</dt><dd>{value}</dd></div>)}</dl></div>
        <div className="grid gap-5"><div className="bg-[#101d2b] p-6 text-white sm:p-8"><Icon name="shield" size={38} /><h2 className="mt-4 !text-2xl">Local gold dealing only</h2><p>The permit describes local buying and selling of gold subject to applicable Kenyan law and permit conditions. It does not establish export authorisation, laboratory accreditation, government endorsement or authority to issue government export certificates.</p></div><div className="notice !mb-0"><Icon name="target" size={25} /><p>These are the supplied permit particulars, not a live confirmation of standing. Confirm the full permit conditions, including remaining pages, and any renewal directly before relying on it.</p></div></div>
      </div>
    </section>
    <section className="section pale"><div className="shell"><SectionHeader eyebrow="Due diligence" title="Check each permission independently" /><ContentSections sections={[
      ["Local mineral dealing", "Check the permit holder, authorised activity, dates and full permit conditions. Transaction records should include mineral names, weights and prices."],
      ["Technical verification", "Confirm the performing facility, methodology, reporting scope and any claimed accreditation with independent evidence."],
      ["Cross-border trade", "Identify the authorised exporter and obtain applicable approvals before arranging transport. AUREX does not claim its dealing permit provides export authority."],
    ]} /><div className="mt-5 flex flex-wrap gap-x-6 gap-y-2">{([["quality", "Quality & accreditation"], ["certificates", "Certificate verification"], ["responsible", "Responsible sourcing"]] as const).map(([route, label]) => <RouteLink key={route} route={route} className="inline-flex min-h-11 items-center font-bold underline">{label} →</RouteLink>)}</div></div></section>
    <section className="section shell"><SectionHeader eyebrow="Document centre" title="Request corporate documents" /><p className="mb-5 max-w-3xl">The licensing statement is available on this page. Other records are provided only where approved for release; no unredacted files, signatures or precise site coordinates are published here.</p><div className="grid gap-4 sm:grid-cols-2">{documents.map(([title, desc]) => <article className="border border-[#ddd7ca] p-5" key={title}><h3 className="mb-2 font-semibold">{title}</h3><p>{desc}</p><a className="mt-2 inline-flex min-h-11 items-center font-bold underline" href={`mailto:${email}?subject=${encodeURIComponent(`Document request: ${title}`)}`} aria-label={`Request ${title} by email`}>Request by email →</a></article>)}</div></section>
  </>;
}
