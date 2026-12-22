import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { PageHero, RouteLink } from "../components/PageParts";
import { buyerFields, destinationLabel, destinationPlaceholder, destinations, evidenceTypes, fileTypes, isGoldTransaction, materials, maxFileBytes, maxFiles, origins, originPlaceholder, principalServices, priorityDestinations, services, sourceTypes, supplierFields, tradeFields, tradeFieldKeys, transactionTypes, units, validOrigins, validWeight, verificationOptions, weightLabel, type Service, type TradeField } from "../data/enquiryFields";
import { AurexApiError, submitAurexEnquiry } from "../utils/enquiryApi";

const sections = ["Service selection", "Transaction details", "Client & company details", "Supporting documents", "Review & submit"];
const emptyTrade = Object.fromEntries(tradeFieldKeys.map((key) => [key, ""])) as Record<TradeField, string>;
const initial = { ...emptyTrade, service: "", serviceField: "", material: "", weight: "", unit: "g", context: "", name: "", email: "", company: "", role: "", phone: "", country: "" };
const panel = "min-w-0 rounded-sm border border-[#ddd7ca] bg-white p-5 sm:p-8";
const fieldClass = "min-h-11 w-full min-w-0 rounded-sm border border-[#a6adb2] bg-white px-3 py-2 text-base";
const outline = "button !bg-white !text-[#101d2b]";

function Field({ label, children }: { label: string; children: ReactNode }) {
  return <label className="grid min-w-0 gap-1.5 text-sm font-semibold">{label}{children}</label>;
}

function Choice({ label, options, value, onChange, required, placeholder = "Select an option" }: { label: string; options: readonly string[]; value: string; onChange: (value: string) => void; required?: boolean; placeholder?: string }) {
  return <Field label={`${label}${required ? " *" : ""}`}><select className={fieldClass} value={value} onChange={(e) => onChange(e.target.value)} required={required}><option value="">{placeholder}</option>{options.map((option) => <option key={option}>{option}</option>)}</select></Field>;
}

function Destination({ value, onChange, required }: { value: string; onChange: (value: string) => void; required: boolean }) {
  const [search, setSearch] = useState("");
  const query = search.trim().toLowerCase();
  const matches = destinations.filter((code) => code === value || !query || destinationLabel(code).toLowerCase().includes(query) || code.toLowerCase() === query || (code === "AE" && query === "dubai"));
  const priority = matches.filter((code) => priorityDestinations.includes(code));
  const remaining = matches.filter((code) => !priorityDestinations.includes(code));
  return <div className="grid min-w-0 gap-2">
    <Field label="Search destinations"><input className={fieldClass} type="search" placeholder="Search by country or code" value={search} onChange={(e) => setSearch(e.target.value)} /></Field>
    <Field label={`Destination Country${required ? " *" : ""}`}><select className={fieldClass} value={value} onChange={(e) => onChange(e.target.value)} required={required}>
      <option value="">{destinationPlaceholder}</option>
      {priority.length > 0 && <optgroup label="Priority destinations">{priority.map((code) => <option key={code} value={code}>{destinationLabel(code)}</option>)}</optgroup>}
      {remaining.length > 0 && <optgroup label="Other destinations">{remaining.map((code) => <option key={code} value={code}>{destinationLabel(code)}</option>)}</optgroup>}
    </select></Field>
    {query && <p className="text-sm text-[#455261]" role="status">{matches.length ? `${matches.length} destinations shown.` : "No matches. Try another search or clear the search to choose Other country."}</p>}
  </div>;
}

export default function EnquiryPage() {
  const [fields, setFields] = useState(initial);
  const [originCountries, setOriginCountries] = useState([""]);
  const [multiple, setMultiple] = useState(false);
  const [files, setFiles] = useState<File[]>([]);
  const [step, setStep] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [reference, setReference] = useState("");
  const heading = useRef<HTMLHeadingElement>(null);
  const focusPending = useRef(false);
  const requestKey = useRef("");
  const formStarted = useRef(false);
  const service = Object.hasOwn(services, fields.service) ? services[fields.service as Service] : undefined;
  const code = fields.service as Service;
  const gold = !!service && isGoldTransaction(code);
  const transactionFields = code === "BUY" ? supplierFields : code === "SEL" ? buyerFields : [];
  useEffect(() => { if (focusPending.current) { heading.current?.focus(); focusPending.current = false; } }, [step, reference]);

  function set<K extends keyof typeof initial>(key: K, value: string) {
    setFields((old) => key === "service" ? { ...initial, name: old.name, email: old.email, company: old.company, role: old.role, phone: old.phone, country: old.country, service: value } : { ...old, [key]: value });
    if (key === "service") { setOriginCountries([""]); setMultiple(false); }
  }
  function go(next: number) {
    focusPending.current = next !== step;
    setError("");
    setStep(next);
  }
  async function advance(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    if (busy) return;
    if (step === 0 && !service) { setError("Select a service to continue."); return; }
    if (step < 4) {
      if (step === 1 && (fields.weight && !validWeight(fields.weight))) {
        setError("Enter a positive weight as a decimal number."); return;
      }
      if (step === 1 && gold && !validOrigins(originCountries.filter(Boolean), multiple)) {
        setError("Choose distinct documented countries or select ‘Origin not yet established’ on its own."); return;
      }
      if (step === 1 && (transactionFields.some((key) => !fields[key].trim()) || (fields.destination === "OTHER" && !fields.destinationOther.trim()) || (!gold && !fields.context.trim()))) {
        setError("Complete the required enquiry details."); return;
      }
      if (step === 2 && (!fields.name.trim() || !fields.country.trim())) { setError("Full name and country are required."); return; }
      go(step + 1); return;
    }
    const honeypot = new FormData(event.currentTarget).get("website");
    requestKey.current ||= crypto.randomUUID();
    const body = new FormData();
    Object.entries(fields).forEach(([key, value]) => body.set(key, value));
    if (fields.destination !== "OTHER") body.delete("destinationOther");
    if (!fields.destination) body.delete("destinationCity");
    originCountries.filter(Boolean).forEach((value) => body.append("originCountries", value));
    body.set("documentedSources", multiple ? "yes" : "no");
    body.set("requestKey", requestKey.current);
    body.set("consent", "yes");
    body.set("website", String(honeypot ?? ""));
    files.forEach((file) => body.append("files", file));
    setBusy(true);
    formStarted.current = true;
    try {
      const saved = await submitAurexEnquiry(body);
      if (!saved.reference) throw new Error("Receipt could not be confirmed. Please retry.");
      focusPending.current = true;
      setReference(saved.reference);
      setFields(initial);
      setOriginCountries([""]);
      setMultiple(false);
      setFiles([]);
    } catch (err) {
      if (err instanceof AurexApiError) {
        if (err.status < 500 || err.status === 503) formStarted.current = false;
        setError(err.message);
      } else {
        setError("We could not confirm whether your enquiry was received. Keep this page open and retry; the same request ID is reused to prevent a duplicate.");
      }
    } finally { setBusy(false); }
  }
  const input = (key: keyof typeof initial, label: string, options: { required?: boolean; type?: string; maxLength?: number } = {}) =>
    <Field key={key} label={`${label}${options.required ? " *" : ""}`}><input required={options.required} maxLength={options.maxLength ?? 160} type={options.type ?? "text"} className={fieldClass} value={fields[key]} onChange={(e) => set(key, e.target.value)} /></Field>;

  return <>
    <PageHero eyebrow="Client enquiry portal" title="Request a Service" intro="Tell us about your material, the service you need and your preferred next steps. We’ll use your enquiry to review scope and requirements." />
    <div className="pale">
      <div className="shell section grid items-start gap-6 lg:grid-cols-[280px_minmax(0,1fr)]">
        <aside className={`${panel} !p-5`}>
          <p className="eyebrow !text-sm">Your enquiry</p>
          <h2 className="!text-2xl">Enquiry progress</h2>
          <ol className="grid gap-1 sm:grid-cols-2 lg:grid-cols-1">
            {sections.map((title, index) => <li key={title}><button type="button" aria-current={step === index && !reference ? "step" : undefined} disabled={index >= step || busy || !!reference || formStarted.current} onClick={() => go(index)} className={`flex min-h-11 w-full items-center gap-3 text-left text-sm enabled:cursor-pointer enabled:hover:underline ${step === index && !reference ? "font-bold" : ""}`}><span className={`grid size-8 shrink-0 place-items-center rounded-full border border-[#b9a67c] ${index === step && !reference ? "bg-[#101d2b] text-white" : "bg-[#f5f2ea]"}`}>{reference || index < step ? "✓" : index + 1}</span>{title}</button></li>)}
          </ol>
          <p className="mt-5 border-t border-[#ddd7ca] pt-4 text-sm text-[#455261]">An enquiry is not confirmation of pricing, acceptance or shipment. Never attach identity or banking documents.</p>
        </aside>
        <section className={panel}>
          <p className="eyebrow !text-sm">{reference ? "Confirmation" : `Step ${step + 1} of ${sections.length}`}</p>
          <h2 ref={heading} tabIndex={-1} className="scroll-mt-24">{reference ? "Enquiry received" : step === 1 ? (gold ? "Tell us about the gold transaction" : "Tell us about your enquiry") : sections[step]}</h2>
          {reference ? <div className="grid gap-4">
            <p role="status">Your reference is <strong>{reference}</strong>. Keep it for any follow-up with AUREX.</p>
            <p>If you do not receive an acknowledgement, check your spam folder or contact us with your reference.</p>
            <div><button className="button button-gold" onClick={() => { setReference(""); requestKey.current = ""; formStarted.current = false; go(0); }}>Start another enquiry</button></div>
          </div> : <form onSubmit={advance} className="grid gap-6">
            {step === 0 && <><div className="rounded-sm border border-[#ddd7ca] bg-[#f5f2ea] p-4"><h3 className="mb-2 text-xl font-semibold">Our principal services</h3><ul className="grid list-disc gap-1 pl-5 text-sm text-[#455261]">{principalServices.map((item) => <li key={item}>{item}</li>)}</ul></div><fieldset><legend className="mb-4 text-sm text-[#455261]">Choose the service that best matches your needs.</legend>
              <div className="grid gap-3 sm:grid-cols-2">{(Object.keys(services) as Service[]).map((id) => <label key={id} className={`flex min-h-24 cursor-pointer items-start gap-3 rounded-sm border p-4 ${fields.service === id ? "border-[#765315] bg-[#f5f2ea]" : "border-[#ddd7ca] hover:border-[#a48445]"}`}><input type="radio" name="service" required className="mt-1 size-4 shrink-0 accent-[#101d2b]" checked={fields.service === id} onChange={() => set("service", id)} /><span><span className="block font-bold">{services[id].title}</span><span className="mt-1 block text-sm text-[#455261]">{services[id].summary}</span></span></label>)}</div>
            </fieldset></>}
            {step === 1 && <div className="grid gap-4 sm:grid-cols-2">
              {service && service.options.length > 0 && <Choice label={service.label} options={service.options} required value={fields.serviceField} onChange={(v) => set("serviceField", v)} />}
              {gold && <>
                <Choice label="Material type" options={materials} required={code !== "DOC"} value={fields.material} onChange={(v) => set("material", v)} />
                <Field label={`${weightLabel(code)}${code === "BUY" || code === "SEL" ? " *" : ""}`}><input className={fieldClass} type="text" inputMode="decimal" placeholder="e.g. 250" maxLength={20} required={code === "BUY" || code === "SEL"} value={fields.weight} onChange={(e) => set("weight", e.target.value)} /></Field>
                <Field label="Weight unit"><select className={fieldClass} value={fields.unit} onChange={(e) => set("unit", e.target.value)}>{units.map((v) => <option key={v} value={v}>{v === "g" ? "Grams (g)" : v === "kg" ? "Kilograms (kg)" : "Troy ounces (oz t)"}</option>)}</select></Field>
                {transactionFields.map((key) => input(key, tradeFields[key].label, { required: true, maxLength: tradeFields[key].limit }))}
                <div className="grid gap-2 sm:col-span-2">
                  {originCountries.map((value, index) => <div className="flex min-w-0 items-end gap-2 [&>label]:flex-1" key={index}><Choice label={index === 0 ? "Country of Gold Origin" : `Additional documented origin ${index}`} placeholder={originPlaceholder} options={origins.filter((country) => (!multiple || country !== "Origin not yet established" || country === value) && (country === value || !originCountries.includes(country)))} value={value} required={multiple} onChange={(next) => setOriginCountries((current) => current.map((country, i) => i === index ? next : country))} />{index > 1 && <button type="button" className="min-h-11 shrink-0 cursor-pointer text-sm underline" onClick={() => setOriginCountries((current) => current.filter((_, i) => i !== index))} aria-label={`Remove additional origin ${index}`}>Remove</button>}</div>)}
                  <label className="flex min-h-11 cursor-pointer items-center gap-2 text-sm"><input className="size-4 shrink-0 accent-[#101d2b]" type="checkbox" checked={multiple} onChange={(e) => { const checked = e.target.checked; setMultiple(checked); setOriginCountries(checked ? [originCountries[0] === "Origin not yet established" ? "" : originCountries[0], ""] : [originCountries[0]]); }} />This gold comes from multiple documented countries.</label>
                  {multiple && originCountries.length < origins.length - 1 && <button type="button" className="min-h-11 w-fit cursor-pointer text-sm font-semibold underline" onClick={() => setOriginCountries([...originCountries, ""])}>Add another documented origin</button>}
                </div>
                <Choice label={tradeFields.sourceType.label} options={sourceTypes} value={fields.sourceType} onChange={(v) => set("sourceType", v)} />
                <Choice label={tradeFields.originEvidence.label} options={evidenceTypes} value={fields.originEvidence} onChange={(v) => set("originEvidence", v)} />
                <Choice label={tradeFields.supplierVerification.label} options={verificationOptions} value={fields.supplierVerification} onChange={(v) => set("supplierVerification", v)} />
                {input("originRegion", tradeFields.originRegion.label, { maxLength: tradeFields.originRegion.limit })}
                <div className="grid gap-3 sm:col-span-2">
                  <Destination value={fields.destination} onChange={(value) => setFields((old) => ({ ...old, destination: value, destinationOther: "", destinationCity: "" }))} required={code === "EXP"} />
                  {fields.destination === "OTHER" && input("destinationOther", tradeFields.destinationOther.label, { required: true, maxLength: tradeFields.destinationOther.limit })}
                  {fields.destination && input("destinationCity", tradeFields.destinationCity.label)}
                  <Choice label={tradeFields.transactionType.label} options={transactionTypes} value={fields.transactionType} onChange={(v) => set("transactionType", v)} />
                  <p className="border-l-2 border-[#c9a45c] bg-[#f5f2ea] p-3 text-sm text-[#455261]">Origin is where the gold was mined or sourced; destination is where it would be received. Listing a country does not authorise trade or export. Export remains subject to applicable permits, customs procedures and regulatory approvals.</p>
                </div>
              </>}
              <div className="sm:col-span-2"><Field label={gold ? "Additional context" : "Enquiry details *"}><textarea className={fieldClass} maxLength={1500} rows={4} required={!gold} value={fields.context} onChange={(e) => set("context", e.target.value)} placeholder={gold ? "Include any sample requirements or target dates." : "Tell us what you need and how we can help."} /></Field></div>
            </div>}
            {step === 2 && <div className="grid gap-4 sm:grid-cols-2">{input("name", "Full name", { required: true })}{input("email", "Email address", { required: true, type: "email", maxLength: 254 })}{input("company", "Company or organisation")}{input("role", "Job title or role")}{input("phone", "Phone number", { type: "tel", maxLength: 50 })}{input("country", "Country", { required: true })}</div>}
            {step === 3 && <div className="grid gap-3">
              <p>Attach up to three optional documents (PDF, JPG or PNG, 2 MB each). Only include files you are authorised to share.</p>
              <Field label="Add supporting documents"><input className={fieldClass} type="file" multiple accept={fileTypes.join(",")} onChange={(e) => {
                const picked = Array.from(e.currentTarget.files ?? []);
                e.currentTarget.value = "";
                if (files.length + picked.length > maxFiles || picked.some((f) => !f.size || f.size > maxFileBytes || !fileTypes.includes(f.type))) { setError("Choose up to three PDF, JPG or PNG files of at most 2 MB each."); return; }
                setFiles([...files, ...picked]); setError("");
              }} /></Field>
              {files.length > 0 && <ul className="grid gap-2">{files.map((file, i) => <li key={`${file.name}-${i}`} className="flex min-w-0 items-center justify-between gap-3 rounded-sm border border-[#ddd7ca] px-3"><span className="min-w-0 wrap-anywhere text-sm">{file.name}</span><button type="button" onClick={() => setFiles(files.filter((_, index) => index !== i))} className="min-h-11 shrink-0 cursor-pointer px-2 text-sm underline" aria-label={`Remove ${file.name}`}>Remove</button></li>)}</ul>}
            </div>}
            {step === 4 && <div className="grid gap-4">
              {([
                ["Service selection", 0, [["Service", service?.title]]],
                ["Transaction or enquiry details", 1, [[service?.label, fields.serviceField], ["Material", fields.material], [weightLabel(code), fields.weight && `${fields.weight} ${fields.unit}`], ["Country of Gold Origin", originCountries.filter(Boolean).join("; ")], ...tradeFieldKeys.map((key) => [tradeFields[key].label, key === "destination" ? destinationLabel(fields.destination) : fields[key]] as const), [gold ? "Additional context" : "Enquiry details", fields.context]]],
                ["Client & company details", 2, [["Name", fields.name], ["Email", fields.email], ["Company", fields.company], ["Role", fields.role], ["Phone", fields.phone], ["Country", fields.country]]],
                ["Supporting documents", 3, [["Attachments", files.map((file) => file.name).join(", ") || "None"]]],
              ] as const).map(([title, index, values]) => <div key={title} className="rounded-sm border border-[#ddd7ca] px-4 pb-4"><div className="flex justify-between gap-2"><h3 className="self-center text-lg font-semibold">{title}</h3>{!formStarted.current && <button type="button" className="min-h-11 cursor-pointer px-2 text-sm underline" onClick={() => go(index)} aria-label={`Edit ${title}`}>Edit</button>}</div><dl className="mt-1 grid gap-2 sm:grid-cols-2">{values.filter(([, value]) => value).map(([label, value]) => <div key={label} className="min-w-0 text-sm"><dt className="font-bold">{label}</dt><dd className="wrap-anywhere text-[#455261]">{value}</dd></div>)}</dl></div>)}
              <label className="flex min-h-11 items-center gap-3 text-sm"><input required type="checkbox" className="size-4 shrink-0 accent-[#101d2b]" />I agree to share these details and any selected files with AUREX to respond to this enquiry.</label>
              <RouteLink route="privacy" className="flex min-h-11 w-fit items-center text-sm underline">Read the Privacy Policy</RouteLink>
              <label hidden>Leave this field blank<input name="website" tabIndex={-1} autoComplete="off" /></label>
            </div>}
            <div role="alert" className={error ? "border-l-4 border-[#9b3029] bg-[#fff1ee] p-3 text-sm font-medium text-[#862c26]" : ""}>{error}</div>
            <div className="flex flex-wrap justify-between gap-3 border-t border-[#ddd7ca] pt-4">
              {step > 0 && !formStarted.current ? <button type="button" className={outline} disabled={busy} onClick={() => go(step - 1)}>← Back</button> : <span />}
              <button className="button button-gold" disabled={busy}>{busy ? "Submitting…" : step === 4 ? (formStarted.current ? "Retry submission" : "Submit enquiry") : "Continue →"}</button>
            </div>
          </form>}
        </section>
      </div>
    </div>
  </>;
}
