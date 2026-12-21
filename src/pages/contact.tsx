import { contactChannels, landlineNumber, landlineTel, whatsappNumber, whatsappUrl } from "../data/contact";
import { ButtonLink, PageHero, RouteLink } from "../components/PageParts";

export default function ContactPage() {
  return <>
    <PageHero eyebrow="Contact & request a quote" title="Discuss your next transaction." intro="Describe the material, service and decision you need to make. We’ll use that information to review the scope and next steps." />
    <section className="section shell contact-layout">
      <div><p className="eyebrow">Start a conversation</p><h2>Contact AUREX</h2><div className="contact-card"><dl className="grid gap-2">{contactChannels.map(([label, address]) => <div key={address}><dt className="text-sm font-bold">{label}</dt><dd><a className="inline-flex min-h-11 items-center wrap-anywhere underline" href={`mailto:${address}`}>{address}</a></dd></div>)}</dl><span>Landline</span><p><a className="underline" href={`tel:${landlineTel}`}>{landlineNumber}</a></p>{whatsappUrl && <><span>WhatsApp</span><p><a className="underline" href={`tel:+${whatsappNumber}`}>+{whatsappNumber}</a> · <a className="underline" href={whatsappUrl} target="_blank" rel="noopener noreferrer">Message us ↗</a></p></>}<span>Operating location</span><p>Lolgorian, Narok County, Kenya</p><span>Postal correspondence</span><p>P.O. Box 1487-00618, Nairobi, Kenya</p><span>Before dispatch</span><p>Request written instructions from the responsible party.</p></div></div>
      <div className="rounded-sm border border-[#ddd7ca] bg-[#f5f2ea] p-6 sm:p-8"><p className="eyebrow">Client enquiries</p><h2>Request a service or quotation</h2><p>Use the dedicated enquiry form for gold verification, assay coordination, sourcing, local gold trading or export facilitation. A successful submission gives you a reference for follow-up.</p><p className="mt-4">An enquiry is not confirmation of acceptance, pricing or shipment. Do not provide identity or banking documents in your initial enquiry.</p><div className="mt-5 flex flex-wrap items-center gap-4"><ButtonLink route="request-a-service">Open enquiry form →</ButtonLink><RouteLink route="privacy" className="inline-flex min-h-11 items-center text-sm underline">Privacy Policy</RouteLink></div></div>
    </section>
  </>;
}
