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
  return <><PageHero eyebrow="Legal & regulatory" title="Regulatory Compliance, Licensing & Due Diligence" intro="Operating within Kenya’s applicable mining, minerals trading and precious-metals regulatory framework." />
    <section className="section shell">
      <SectionHeader eyebrow="Company registration" title="Licensed scope. Documented decisions." />
      <p className="mb-7 max-w-4xl text-[#455261]">AUREX Laboratories Limited is a Kenyan precious-metals company. Confirm its corporate registration and the identity of the contracting entity separately from its mineral dealing permissions. An approved Certificate of Incorporation may be requested below.</p>
      <div className="grid items-start gap-8 lg:grid-cols-[1.2fr_0.8fr]">
        <div className="border border-[#ddd7ca]"><div className="bg-[#f5f2ea] p-5 sm:p-7"><img className="regulatory-logo" src={`${import.meta.env.BASE_URL}brand/aurex-lockup-horizontal-navy.svg`} alt="AUREX Laboratories" /><p className="eyebrow">Republic of Kenya</p><h2>Mineral Dealer’s Permit</h2><span className="status status-pending">{permitStatus()}</span></div><dl>{permit.map(([label, value]) => <div key={label} className="grid gap-1 border-t border-[#e5dfd3] px-5 py-3 sm:grid-cols-[0.8fr_1.2fr] sm:gap-4 sm:px-7"><dt className="font-semibold">{label}</dt><dd>{value}</dd></div>)}</dl></div>
        <div className="grid gap-5"><div className="bg-[#101d2b] p-6 text-white sm:p-8"><Icon name="shield" size={38} /><h2 className="mt-4 !text-2xl">Local gold dealing only</h2><p>The permit describes local buying and selling of gold subject to applicable Kenyan law and permit conditions. It does not establish export authorisation, laboratory accreditation, government endorsement or authority to issue government export certificates.</p></div><div className="notice !mb-0"><Icon name="target" size={25} /><p>These are the supplied permit particulars, not a live confirmation of standing. Confirm the full permit conditions, including remaining pages, and any renewal directly before relying on it.</p></div></div>
      </div>
    </section>
    <section className="section pale"><div className="shell"><SectionHeader eyebrow="Scope of activities" title="Three pillars. Separate permissions." />
      <div className="grid gap-4 lg:grid-cols-3">{([
        ["trading", "Mineral Trading", "The supplied permit states buying and selling gold locally, subject to its conditions and validity. Confirm current standing and the full permit before entering into a transaction."],
        ["verification", "Gold Verification", "AUREX can support preliminary assessment, weight checks and independent assay coordination. Confirm the performing facility, method, reporting scope and any claimed accreditation separately."],
        ["international", "Export Facilitation", "AUREX coordinates documentation and works with authorised channels. Competent authorities retain responsibility for statutory inspection, valuation, export permits and approvals."],
      ] as const).map(([route, title, copy], index) => <article key={route} className="border border-[#ddd7ca] bg-white p-5 sm:p-6"><p className="eyebrow !text-sm">0{index + 1}</p><h3 className="mb-2 text-xl font-semibold">{title}</h3><p className="text-[#455261]">{copy}</p><RouteLink route={route} className="mt-2 inline-flex min-h-11 items-center text-sm font-bold underline">Explore {title.toLowerCase()} →</RouteLink></article>)}</div>
      <div className="notice !mt-5 !mb-0"><Icon name="shield" size={25} /><p>Additional activities would require separate approvals or independently verifiable accreditation. AUREX does not claim government endorsement, refinery approval, accredited in-house assay, government certification authority or exporter status on the basis of this permit.</p></div>
    </div></section>
    <section className="section shell"><SectionHeader eyebrow="Due diligence" title="How AUREX approaches compliance" /><ContentSections sections={[
      ["Regulatory oversight", "Kenya’s Ministry responsible for Mining administers the relevant mineral dealing permissions. Verify the issuing authority, full permit conditions and any renewal directly. An enquiry or commercial agreement does not replace a statutory approval."],
      ["Responsible sourcing", "Identify suppliers and counterparties, check relevant licences, and review origin records and chain-of-custody evidence. Pause an engagement if material origin or ownership cannot be reconciled."],
      ["Gold verification and documentation", "Document lot identity, weight and supporting records. When testing is appropriate, engage a qualified independent facility and verify its report and scope directly. Preliminary checks are not proof of purity for an entire lot."],
      ["KYC, AML and transaction records", "Apply risk-based counterparty checks, maintain appropriate transaction records, and escalate unresolved concerns before proceeding. Transaction registers should identify the mineral, weight and price and link them to supporting records."],
      ["Our commitment", "Support transparent, documented transactions connecting legitimate suppliers, buyers and appropriately authorised service providers."],
    ]} /><div className="mt-5 flex flex-wrap gap-x-6 gap-y-2">{([["quality", "Quality & accreditation"], ["certificates", "Certificate verification"], ["responsible", "Responsible sourcing"]] as const).map(([route, label]) => <RouteLink key={route} route={route} className="inline-flex min-h-11 items-center font-bold underline">{label} →</RouteLink>)}</div></section>
    <section className="section shell"><SectionHeader eyebrow="Document centre" title="Request corporate documents" /><p className="mb-5 max-w-3xl">The licensing statement is available on this page. Other records are provided only where approved for release; no unredacted files, signatures or precise site coordinates are published here.</p><div className="grid gap-4 sm:grid-cols-2">{documents.map(([title, desc]) => <article className="border border-[#ddd7ca] p-5" key={title}><h3 className="mb-2 font-semibold">{title}</h3><p>{desc}</p><a className="mt-2 inline-flex min-h-11 items-center font-bold underline" href={`mailto:${email}?subject=${encodeURIComponent(`Document request: ${title}`)}`} aria-label={`Request ${title} by email`}>Request by email →</a></article>)}</div></section>
  </>;
}
