import { useState, type FormEvent } from "react";
import { ButtonLink, PageHero } from "../components/PageParts";
import { Icon } from "../components/Icon";
import { certificateEmail } from "../data/contact";

type CertificateResult = { status: "valid" | "revoked" | "expired" | "not-found" | "error"; number?: string; issued?: string; message?: string };

export default function CertificatePage() {
  const [number, setNumber] = useState("");
  const [result, setResult] = useState<CertificateResult | null>(null);
  const [loading, setLoading] = useState(false);
  const apiUrl = import.meta.env.VITE_CERTIFICATE_API_URL as string | undefined;

  async function verify(event: FormEvent) {
    event.preventDefault();
    const clean = number.trim();
    if (!clean) return;
    setResult(null);
    setLoading(true);
    if (!apiUrl) {
      setResult({ status: "error", number: clean, message: "Online lookup is unavailable. This does not determine authenticity. Contact AUREX or the issuing facility." });
      setLoading(false);
      return;
    }
    try {
      const response = await fetch(`${apiUrl.replace(/\/$/, "")}/${encodeURIComponent(clean)}`);
      if (response.status === 404) {
        setResult({ status: "not-found", number: clean, message: "No matching record was found in the connected service." });
        return;
      }
      if (!response.ok) throw new Error("Lookup failed");
      const payload = await response.json() as CertificateResult;
      if (!["valid", "revoked", "expired", "not-found"].includes(payload?.status)) throw new Error("Unrecognized status");
      setResult({ status: payload.status, number: clean, issued: typeof payload.issued === "string" ? payload.issued : undefined });
    } catch {
      setResult({ status: "error", message: "The verification service is temporarily unavailable. Please contact AUREX directly." });
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <PageHero eyebrow="Certificate verification" title="Verify an analytical certificate." intro="Use the certificate identifier exactly as shown on the controlled report." />
      <section className="section shell certificate-layout">
        <div className="verify-box"><h2>Certificate lookup</h2><p>{apiUrl ? "Enter the reference from your report to check the connected records service." : "Online lookup is not currently connected. Contact AUREX or the issuing facility to verify a report."}</p>{apiUrl ? <form onSubmit={verify}><label htmlFor="certificate">Certificate number</label><div><input id="certificate" required maxLength={120} value={number} onChange={(event) => { setNumber(event.target.value); setResult(null); }} disabled={loading} placeholder="Enter certificate number" /><button className="button button-gold" disabled={loading || !number.trim()}>{loading ? "Checking…" : "Verify certificate"}</button></div></form> : <ButtonLink route="contact">Ask about a report →</ButtonLink>}<div role="status">{result && <div className={`result result-${result.status}`}><span className={`status status-${result.status}`}>{result.status === "error" ? "Lookup unavailable" : result.status.replace("-", " ")}</span><h3 className="break-all">{result.number || "Verification result"}</h3><p>{result.message || "The certificate record was returned by the connected records service."}</p>{result.issued && <p>Issued: {result.issued}</p>}</div>}</div></div>
        <aside className="verify-help"><Icon name="shield" size={45} /><h3>Controlled statuses</h3><ul><li><b>Valid</b> — current record matches</li><li><b>Revoked</b> — certificate withdrawn</li><li><b>Expired</b> — validity period ended</li><li><b>Not found</b> — no matching live record</li></ul><p>Do not accept screenshots or this page alone as proof. Contact AUREX if details differ from the original certificate.</p><a className="inline-flex min-h-11 max-w-full items-center wrap-anywhere text-sm underline" href={`mailto:${certificateEmail}`}>{certificateEmail}</a></aside>
      </section>
    </>
  );
}
