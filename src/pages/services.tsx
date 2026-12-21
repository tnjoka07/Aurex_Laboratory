import { divisions as services } from "../data/corporate";
import { ButtonLink, ContentSections, CtaBand, PageHero, RouteLink, SectionHeader, ServiceCard } from "../components/PageParts";
import { Icon } from "../components/Icon";
import { assayEmail } from "../data/contact";

export default function ServicesPage() {
  return (
    <>
      <PageHero eyebrow="Our principal services" title="Five divisions. One documented process." intro="Explore local gold trading, verification and independent assay coordination, sourcing, trade documentation and export facilitation." />
      <section className="section shell">
        <div className="notice"><Icon name="shield" size={28} /><p><strong>Confirm scope before proceeding.</strong> Activities depend on applicable permissions, the material and counterparties involved, qualified third-party capacity where needed, and written acceptance.</p></div>
        <div className="service-grid service-grid-large">{services.map((service) => <ServiceCard key={service.title} service={service} detailed />)}</div>
      </section>
      <section className="process section pale"><div className="shell"><SectionHeader eyebrow="How it works" title="From enquiry to agreed next steps" /><div className="four-grid steps">{["Define the requirement", "Review documents and permissions", "Agree scope and responsibilities", "Record the outcome"].map((step, i) => <div key={step}><b>0{i + 1}</b><h3>{step}</h3></div>)}</div></div></section>
      <CtaBand />
    </>
  );
}

export function ServiceDetail({ service }: { service: typeof services[number] }) {
  return <><PageHero eyebrow="Our services" title={service.title} intro={service.summary} /><section className="section shell"><div className="notice"><Icon name={service.icon} size={26} /><p>{service.detail}</p></div><ContentSections sections={service.topics} /><div className="actions mt-7"><ButtonLink route="request-a-service">Discuss your requirements →</ButtonLink>{service.route === "verification" && <a className="inline-flex min-h-11 items-center font-semibold underline" href={`mailto:${assayEmail}`}>Email assay enquiries</a>}<RouteLink route="services" className="inline-flex min-h-11 items-center font-semibold underline">All services</RouteLink></div></section><CtaBand /></>;
}
