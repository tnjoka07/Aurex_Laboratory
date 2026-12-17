import { useState, type FormEvent } from "react";
import { divisions as services, email } from "../data/corporate";
import { whatsappUrl } from "../data/contact";
import { Field, PageHero, RouteLink } from "../components/PageParts";
import { Icon } from "../components/Icon";

export default function ContactPage() {
  const [feedback, setFeedback] = useState<"sent" | "error" | null>(null);
  const [draft, setDraft] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const webhook = import.meta.env.VITE_QUOTE_API_URL as string | undefined;

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFeedback(null);
    setDraft("");
    const form = event.currentTarget;
    const data = Object.fromEntries(new FormData(form));
    const body = [
      `Name: ${data.name}`, `Organisation: ${data.organization || "Not specified"}`, `Email: ${data.email}`, `Phone: ${data.phone || "Not specified"}`,
      `Service: ${data.service}`, "", String(data.details),
    ].join("\n");
    const mail = `mailto:${email}?subject=${encodeURIComponent(`AUREX enquiry: ${data.service}`)}&body=${encodeURIComponent(body)}`;
    if (webhook) {
      setSubmitting(true);
      try {
        const response = await fetch(webhook, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) });
        if (!response.ok) throw new Error("Submission failed");
        setFeedback("sent");
        form.reset();
      } catch {
        setFeedback("error");
        setDraft(mail);
      } finally {
        setSubmitting(false);
      }
    } else {
      setDraft(mail);
    }
  }

  return (
    <>
      <PageHero eyebrow="Contact & request a quote" title="Discuss your next transaction." intro="Describe the material, service and decision you need to make. We’ll use that information to review the scope and next steps." />
      <section className="section shell contact-layout">
        <div><p className="eyebrow">Start a conversation</p><h2>Request a service or quotation</h2><p>An enquiry is not confirmation of acceptance, pricing or shipment. Do not include identity or banking documents in the first message.</p><div className="contact-card"><span>Email</span><a className="inline-flex min-h-11 items-center break-all underline" href={`mailto:${email}`}>{email}</a>{whatsappUrl && <a className="inline-flex min-h-11 items-center underline" href={whatsappUrl} target="_blank" rel="noopener noreferrer">Chat on WhatsApp ↗</a>}<span>Operating location</span><p>Lolgorian, Narok County, Kenya</p><span>Postal correspondence</span><p>P.O. Box 1487-00618, Nairobi, Kenya</p><span>Before dispatch</span><p>Request written instructions from the responsible party.</p></div></div>
        <form className="quote-form" onSubmit={submit} onChange={() => { if (draft) setDraft(""); if (feedback) setFeedback(null); }}>
          <div className="two-grid"><Field label="Full name" name="name" required /><Field label="Organization" name="organization" /></div>
          <div className="two-grid"><Field label="Email address" name="email" type="email" required /><Field label="Phone number" name="phone" type="tel" /></div>
          <label>Requested service<select name="service" required defaultValue=""><option value="" disabled>Select a service</option>{services.map((service) => <option key={service.title}>{service.title}</option>)}<option>Licence or corporate document request</option><option>Certificate or report verification</option><option>General enquiry</option></select></label>
          <label>Project information<textarea name="details" rows={5} maxLength={1400} required placeholder="Material, estimated quantity, location, objective and target timing" /></label>
          <label className="consent min-h-11 cursor-pointer"><input type="checkbox" name="consent" required /> <span>I agree to share these details with AUREX for this enquiry.</span></label>
          <RouteLink route="privacy" className="inline-flex min-h-11 items-center self-start underline">Read our Privacy Policy</RouteLink>
          {!webhook && <p>Email delivery: this form prepares a draft. You send it from your email app.</p>}
          <button className="button button-gold" disabled={submitting}>{submitting ? "Submitting…" : webhook ? "Submit enquiry" : "Prepare email enquiry"}</button>
          <div role="status">{feedback === "sent" && <div className="success"><Icon name="check" size={24} /><span>Your enquiry was accepted by the submission service.</span></div>}{feedback === "error" && <p className="text-[#a33b35]">Online delivery could not be confirmed. You can send the enquiry by email instead.</p>}{draft && <div className="mt-2 border-l-4 border-[#c9a45c] bg-[#f5f2ea] p-4"><p>Draft ready. Nothing has been sent from this draft.</p><a className="inline-flex min-h-11 items-center font-bold underline" href={draft}>Open email draft →</a></div>}</div>
        </form>
      </section>
    </>
  );
}
