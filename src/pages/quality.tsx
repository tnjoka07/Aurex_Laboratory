import { CtaBand, PageHero, SectionHeader } from "../components/PageParts";
import { Icon } from "../components/Icon";

const qualityItems = [
  ["Traceable samples", "Unique identification and documented custody from receipt through reporting."],
  ["Controlled methods", "Approved procedures, review points and method-specific quality controls."],
  ["Competent personnel", "Role-based authorization, training records and ongoing competency assessment."],
  ["Defensible results", "Technical review, controlled reporting and retained analytical records."],
];

export default function QualityPage() {
  return (
    <>
      <PageHero eyebrow="Quality & ISO" title="Evidence before claims." intro="Quality is demonstrated through controlled work, traceability and transparent communication about accreditation status." />
      <section className="section shell quality-intro">
        <div><p className="eyebrow">Quality considerations</p><h2>Consistent processes. Traceable decisions.</h2><p>When commissioning testing, confirm how the performing facility controls samples, selects methods, maintains equipment and reviews results. The checkpoints below are questions to discuss with that facility, not claims about AUREX’s own capabilities.</p></div>
        <aside><span className="status status-pending">No AUREX accreditation claimed</span><h3>ISO/IEC 17025 accreditation</h3><p>Verify any external laboratory’s current accreditation and the exact methods covered with the relevant accreditation body. A Mineral Dealer’s Permit does not provide laboratory accreditation or ILAC recognition.</p></aside>
      </section>
      <section className="section pale"><div className="shell four-grid">{qualityItems.map(([title, text], i) => <article className="quality-card" key={title}><Icon name={i === 0 ? "target" : i === 1 ? "gear" : i === 2 ? "shield" : "check"} /><h3>{title}</h3><p>{text}</p></article>)}</div></section>
      <section className="section shell method-section"><SectionHeader eyebrow="Analytical assurance" title="Quality controls by design" /><div className="two-grid"><div><h3>Before analysis</h3><ul><li>Review client requirements and sample suitability</li><li>Assign unique sample identification</li><li>Confirm preparation and method instructions</li></ul></div><div><h3>During and after analysis</h3><ul><li>Apply blanks, references, duplicates or other relevant controls</li><li>Review exceptions and authorized results</li><li>Issue controlled reports with traceable records</li></ul></div></div></section>
      <CtaBand />
    </>
  );
}
