import { CtaBand, PageHero } from "../components/PageParts";
import { Icon } from "../components/Icon";

export default function InternationalPage() {
  return (
    <>
      <PageHero eyebrow="Export facilitation · International clients" title="Plan the trade before moving the material." intro="AUREX can discuss coordination with appropriately authorised exporters, testing facilities and logistics providers. Each shipment is subject to its own approvals." />
      <section className="section shell">
        <div className="notice"><Icon name="globe" size={30} /><p><strong>The local dealing permit is not an export permit.</strong> Confirm country eligibility, importer and exporter responsibilities, customs documentation, carrier instructions and sample restrictions in writing before any shipment.</p></div>
        <div className="timeline">
          {[["01", "Define the proposal", "Share the material, approximate quantity, origin, destination and purpose."], ["02", "Identify the parties", "Confirm who will handle export, import, logistics and technical verification, and what permissions each party must hold."], ["03", "Review approvals and documents", "Check relevant origin, commercial, customs and export documents with the appropriate parties."], ["04", "Confirm handling in writing", "Agree packaging, labelling, transport, insurance and handover details with the responsible providers."], ["05", "Reconcile the records", "Keep the approval and shipment references with the relevant lot, weight and reporting records."]].map(([n, title, text]) => <article key={n}><b>{n}</b><div><h3>{title}</h3><p>{text}</p></div></article>)}
        </div>
      </section>
      <section className="section pale"><div className="shell two-grid"><div><p className="eyebrow">Before shipping</p><h2>Do not dispatch without confirmation</h2><p>Unapproved shipments may be delayed, rejected or incur additional handling and customs costs.</p></div><div className="check-list">{["Confirmed quotation and scope", "Approved sample list and identifiers", "Written shipping instructions", "Required safety and customs documents", "Named client and laboratory contacts"].map((item) => <span key={item}><Icon name="check" size={22} />{item}</span>)}</div></div></section>
      <CtaBand />
    </>
  );
}
