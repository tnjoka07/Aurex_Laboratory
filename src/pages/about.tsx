import { industryAssetUrl } from "../data/assets";
import { CtaBand, RouteLink } from "../components/PageParts";
import { Icon, type IconName } from "../components/Icon";

export default function AboutPage() {
  return (
    <>
      <section className="about-masthead">
        <div className="shell">
          <div className="about-intro">
            <p className="eyebrow">About AUREX Laboratories</p>
            <h1>Grounded in Kenya.<br /><em>Focused on trust.</em></h1>
            <p>A Kenyan precious-metals company bringing care, clarity and proper documentation to gold transactions.</p>
          </div>
          <div className="about-photo-row">
            {[
              ["mining-machinery.png", "Representative open-pit mining landscape", "Mining context"],
              ["analyst.jpg", "Representative laboratory analyst at work", "Independent verification"],
              ["gold-nuggets.png", "Gold nuggets on a dark surface", "Precious metals"],
            ].map(([file, alt, label], index) => (
              <figure className={`about-photo about-photo-${index + 1}`} key={file}>
                <img src={industryAssetUrl(file)} alt={alt} loading="lazy" />
                <figcaption>{label}</figcaption>
              </figure>
            ))}
          </div>
          <p className="about-image-note">Illustrative industry photography; these images do not depict AUREX facilities, staff, holdings or partners.</p>
        </div>
      </section>
      <section className="about-overview shell">
        <p className="about-statement">We believe every precious-metals transaction should be <strong>clear to understand, properly documented and handled within the right scope.</strong></p>
        <div className="about-facts" aria-label="AUREX at a glance">
          {[["Company", "AUREX Laboratories Limited"], ["Base", "Kenya"], ["Focus", "Local gold trade"], ["Approach", "Documented and responsible"]].map(([label, value]) => (
            <div key={label}><span>{label}</span><strong>{value}</strong></div>
          ))}
        </div>
      </section>
      <section className="about-stories">
        <div className="shell about-story-list">
          <article className="about-story">
            <div className="about-story-copy">
              <p className="eyebrow">Our approach</p>
              <h2>Make each step easier to understand.</h2>
              <p>Good transactions begin with clear expectations. We focus on confirming who is involved, describing the material and agreeing the commercial terms and records before next steps are taken.</p>
              <ul><li>Establish the parties and their relevant authority.</li><li>Identify the material, lot and agreed transaction terms.</li><li>Keep supporting records together for review.</li></ul>
              <RouteLink route="compliance" className="about-text-link">Explore licensing & compliance <span>→</span></RouteLink>
            </div>
            <figure className="about-story-image">
              <img src={industryAssetUrl("mine-aerial.png")} alt="Representative aerial view of a mine site" loading="lazy" />
              <figcaption>Responsible trade starts with clear records.</figcaption>
            </figure>
          </article>
          <article className="about-story about-story-reverse">
            <div className="about-story-copy">
              <p className="eyebrow">Clear responsibilities</p>
              <h2>Verification should stand on its own evidence.</h2>
              <p>Testing and assay findings belong to the facility that receives and analyses a sample. Confirm the method, sample identity, reporting scope and the laboratory’s current accreditation directly with that facility.</p>
              <p className="about-story-note">AUREX does not claim laboratory accreditation. A mineral dealer’s permit is not an assay certificate or export approval.</p>
              <RouteLink route="quality" className="about-text-link">How to assess quality evidence <span>→</span></RouteLink>
            </div>
            <figure className="about-story-image">
              <img src={industryAssetUrl("lab.jpg")} alt="Representative laboratory equipment and work area" loading="lazy" />
              <figcaption>Independent facilities are responsible for their own results.</figcaption>
            </figure>
          </article>
        </div>
      </section>
      <section className="section shell about-principles">
        <div className="about-section-heading">
          <p className="eyebrow">What guides our work</p>
          <h2>Clarity at every handover.</h2>
          <p>Practical principles help all parties understand what is known, what needs checking and who is responsible for the next step.</p>
        </div>
        <div className="about-principle-grid">
          {[["shield", "Defined scope", "Check the relevant permit, activity, parties and conditions before relying on an approval."], ["mountain", "Traceable origin", "Keep source and custody records connected to the same material and lot."], ["flask", "Independent evidence", "Use appropriately qualified third parties for testing and confirm what each result covers."], ["globe", "Proper approvals", "Treat export, customs and destination requirements as separate checks before dispatch."]].map(([icon, title, text]) => (
            <article key={title}><Icon name={icon as IconName} size={29} /><h3>{title}</h3><p>{text}</p></article>
          ))}
        </div>
      </section>
      <section className="section about-faq">
        <div className="about-section-heading">
          <p className="eyebrow">A few helpful details</p>
          <h2>Questions about AUREX</h2>
          <p>Understand our role and the checks to make before a transaction or shipment.</p>
        </div>
        <div className="about-faq-list">
          {[
            ["What does AUREX do?", "AUREX Laboratories Limited is a Kenya-based precious-metals company. Its stated Mineral Dealer’s Permit covers buying and selling gold locally. Other activities, including testing and export, require separate providers, permissions or approvals where applicable."],
            ["Does the Mineral Dealer’s Permit authorise gold exports?", "No. The permit information describes local buying and selling of gold. Exporting material requires separate checks and the relevant approvals for the parties, goods and destination."],
            ["Does AUREX operate an accredited assay laboratory?", "AUREX does not claim laboratory accreditation. Confirm any laboratory’s current accreditation, covered methods, sample requirements and report directly with the issuing facility and relevant accreditation body."],
            ["What should I prepare before making an enquiry?", "Share a brief description of the material, your organisation, the intended transaction and the records you can provide. Do not send identity, banking or other sensitive documents through an initial enquiry; ask us for an appropriate channel first."],
          ].map(([question, answer], index) => (
            <details key={question} open={index === 0}>
              <summary><span>{question}</span><span className="about-faq-icon" aria-hidden="true">+</span></summary>
              <p>{answer}</p>
            </details>
          ))}
        </div>
      </section>
      <CtaBand />
    </>
  );
}
