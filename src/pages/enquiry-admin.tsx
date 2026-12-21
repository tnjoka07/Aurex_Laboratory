import { useEffect, useState, type FormEvent } from "react";
import { PageHero } from "../components/PageParts";
import { services, statuses, tradeFields, type Service } from "../data/enquiryFields";
import { AurexApiError, aurexApi } from "../utils/enquiryApi";

type Admin = { id: string; email: string };
type Enquiry = {
  id: string;
  reference: string;
  service_code: Service;
  service_title: string;
  status: string;
  client_name: string;
  client_email: string;
  client_company: string;
  client_country: string;
  created_at: string;
};
type DetailValue = string | boolean | string[];
type Detail = {
  enquiry: Enquiry & {
    client_role: string;
    client_phone: string;
    updated_at: string;
    details: Record<string, DetailValue>;
  };
  documents: { id: string; original_name: string; file_size: number; created_at: string }[];
  emails: { id: string; kind: string; recipient: string; subject: string; text_body: string; status: string; attempts: number; last_error: string | null; created_at: string; sent_at: string | null }[];
  events: { id: number; actor_type: string; actor_email: string | null; action: string; details: Record<string, unknown>; created_at: string }[];
};
type ListResult = { rows: Enquiry[]; total: number; page: number; limit: number };
type Filters = { q: string; status: string; service: string };

const fieldClass = "min-h-11 w-full rounded-sm border border-[#9ca6af] bg-white px-3 py-2 text-base";
const panelClass = "min-w-0 rounded-sm border border-[#ddd7ca] bg-white p-5 sm:p-7";
const emptyFilters: Filters = { q: "", status: "", service: "" };

function errorText(error: unknown) {
  return error instanceof Error ? error.message : "The request could not be completed.";
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeStyle: "short" }).format(new Date(value));
}

function detailLabel(key: string) {
  if (key === "originCountries") return "Country of gold origin";
  if (key === "destination") return "Destination country";
  if (key === "consent") return "Privacy consent recorded";
  if (key === "serviceField") return "Service requirement";
  if (key === "context") return "Additional information";
  if (key === "unit") return "Weight unit";
  return tradeFields[key as keyof typeof tradeFields]?.label ?? key.replace(/[A-Z]/g, (letter) => ` ${letter.toLowerCase()}`);
}

function displayValue(value: DetailValue) {
  if (typeof value === "boolean") return value ? "Yes" : "No";
  return Array.isArray(value) ? value.join(", ") : value;
}

function FilterQuery({ filters }: { filters: Filters }) {
  const query = new URLSearchParams(Object.fromEntries(Object.entries(filters).filter(([, value]) => value)));
  return query.toString();
}

export default function EnquiryAdminPage() {
  const [admin, setAdmin] = useState<Admin | null>(null);
  const [checkingSession, setCheckingSession] = useState(true);
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [filters, setFilters] = useState<Filters>(emptyFilters);
  const [draftFilters, setDraftFilters] = useState<Filters>(emptyFilters);
  const [list, setList] = useState<ListResult | null>(null);
  const [page, setPage] = useState(1);
  const [selectedId, setSelectedId] = useState("");
  const [detail, setDetail] = useState<Detail | null>(null);
  const [status, setStatus] = useState("");
  const [note, setNote] = useState("");
  const [message, setMessage] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const [pageError, setPageError] = useState("");
  const [refresh, setRefresh] = useState(0);

  useEffect(() => {
    aurexApi<{ admin: Admin }>("/staff/session")
      .then((result) => setAdmin(result.admin))
      .catch((error) => {
        if (!(error instanceof AurexApiError) || error.status !== 401) setPageError(errorText(error));
      })
      .finally(() => setCheckingSession(false));
  }, []);

  useEffect(() => {
    if (!admin) return;
    const query = new URLSearchParams({ ...filters, page: String(page), limit: "25" });
    const controller = new AbortController();
    aurexApi<ListResult>(`/staff/enquiries?${query}`, { signal: controller.signal })
      .then((result) => setList(result))
      .catch((error) => {
        if (!controller.signal.aborted) setPageError(errorText(error));
      });
    return () => controller.abort();
  }, [admin, filters, page, refresh]);

  useEffect(() => {
    if (!admin || !selectedId) {
      setDetail(null);
      return;
    }
    const controller = new AbortController();
    aurexApi<Detail>(`/staff/enquiries/${encodeURIComponent(selectedId)}`, { signal: controller.signal })
      .then((result) => {
        setDetail(result);
        setStatus(result.enquiry.status);
      })
      .catch((error) => {
        if (!controller.signal.aborted) setPageError(errorText(error));
      });
    return () => controller.abort();
  }, [admin, selectedId, refresh]);

  async function signIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setLoginError("");
    try {
      const result = await aurexApi<{ admin: Admin }>("/staff/login", {
        method: "POST",
        body: JSON.stringify({ email: loginEmail, password: loginPassword }),
      });
      setAdmin(result.admin);
      setLoginPassword("");
    } catch (error) {
      setLoginError(errorText(error));
    } finally {
      setBusy(false);
    }
  }

  async function signOut() {
    setBusy(true);
    try {
      await aurexApi("/staff/logout", { method: "POST", body: "{}" });
      setAdmin(null);
      setList(null);
      setDetail(null);
      setSelectedId("");
    } catch (error) {
      setPageError(errorText(error));
    } finally {
      setBusy(false);
    }
  }

  async function saveReview(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!detail) return;
    setBusy(true);
    setPageError("");
    setNotice("");
    try {
      await aurexApi(`/staff/enquiries/${encodeURIComponent(detail.enquiry.id)}`, {
        method: "PATCH",
        body: JSON.stringify({ status, note }),
      });
      setNote("");
      setNotice("Review update saved to the audit history.");
      setRefresh((value) => value + 1);
    } catch (error) {
      setPageError(errorText(error));
    } finally {
      setBusy(false);
    }
  }

  async function sendClientMessage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!detail || !message.trim()) return;
    setBusy(true);
    setPageError("");
    setNotice("");
    try {
      await aurexApi(`/staff/enquiries/${encodeURIComponent(detail.enquiry.id)}/messages`, {
        method: "POST",
        body: JSON.stringify({ message }),
      });
      setMessage("");
      setNotice("Client message queued for delivery and recorded.");
      setRefresh((value) => value + 1);
    } catch (error) {
      setPageError(errorText(error));
    } finally {
      setBusy(false);
    }
  }

  const exportQuery = FilterQuery({ filters });
  const exportHref = `/api/aurex/staff/enquiries/export.csv${exportQuery ? `?${exportQuery}` : ""}`;

  return <>
    <PageHero eyebrow="Authorised staff only" title="Enquiry Management" intro="Review client submissions, manage status, record internal notes, and communicate securely." />
    <section className="section shell">
      {checkingSession ? <p role="status">Checking staff session…</p> : !admin ? (
        <form className={`${panelClass} mx-auto grid max-w-xl gap-4`} onSubmit={signIn}>
          <div><p className="eyebrow">AUREX staff access</p><h2 className="!text-3xl">Sign in</h2><p className="mt-2 text-sm text-[#455261]">Administrator accounts are provisioned by an authorised server operator. There is no public registration.</p></div>
          <label className="grid gap-1.5 text-sm font-semibold">Work email<input className={fieldClass} type="email" autoComplete="username" required maxLength={254} value={loginEmail} onChange={(event) => setLoginEmail(event.target.value)} /></label>
          <label className="grid gap-1.5 text-sm font-semibold">Password<input className={fieldClass} type="password" autoComplete="current-password" required maxLength={200} value={loginPassword} onChange={(event) => setLoginPassword(event.target.value)} /></label>
          {loginError && <p role="alert" className="border-l-4 border-[#9b3029] bg-[#fff1ee] p-3 text-sm text-[#862c26]">{loginError}</p>}
          <button className="button button-gold w-fit" disabled={busy}>{busy ? "Signing in…" : "Sign in securely"}</button>
        </form>
      ) : (
        <div className="grid gap-5">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-sm border border-[#ddd7ca] bg-[#f5f2ea] p-4">
            <p className="text-sm">Signed in as <strong>{admin.email}</strong></p>
            <div className="flex flex-wrap gap-2"><a className="button !min-h-10 !bg-white !text-[#101d2b]" href={exportHref}>Export CSV</a><button type="button" className="button !min-h-10 !bg-white !text-[#101d2b]" onClick={signOut} disabled={busy}>Sign out</button></div>
          </div>
          <form className={`${panelClass} grid gap-3 md:grid-cols-[minmax(0,1fr)_220px_220px_auto] md:items-end`} onSubmit={(event) => { event.preventDefault(); setFilters(draftFilters); setPage(1); setSelectedId(""); setPageError(""); }}>
            <label className="grid gap-1.5 text-sm font-semibold">Search<input className={fieldClass} placeholder="Reference, client, email, company" value={draftFilters.q} onChange={(event) => setDraftFilters((value) => ({ ...value, q: event.target.value }))} /></label>
            <label className="grid gap-1.5 text-sm font-semibold">Status<select className={fieldClass} value={draftFilters.status} onChange={(event) => setDraftFilters((value) => ({ ...value, status: event.target.value }))}><option value="">All statuses</option>{statuses.map((value) => <option key={value}>{value}</option>)}</select></label>
            <label className="grid gap-1.5 text-sm font-semibold">Service<select className={fieldClass} value={draftFilters.service} onChange={(event) => setDraftFilters((value) => ({ ...value, service: event.target.value }))}><option value="">All services</option>{Object.entries(services).map(([code, value]) => <option key={code} value={code}>{value.title}</option>)}</select></label>
            <button className="button button-gold" type="submit">Apply filters</button>
          </form>
          {pageError && <p role="alert" className="border-l-4 border-[#9b3029] bg-[#fff1ee] p-3 text-sm text-[#862c26]">{pageError}</p>}
          {notice && <p role="status" className="border-l-4 border-[#40704b] bg-[#edf6ee] p-3 text-sm text-[#25462d]">{notice}</p>}
          <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
            <section className={panelClass} aria-labelledby="enquiry-list-title">
              <div className="flex items-center justify-between gap-3"><h2 id="enquiry-list-title" className="!text-2xl">Enquiries</h2><span className="text-sm text-[#455261]">{list?.total ?? 0} records</span></div>
              <div className="mt-4 grid divide-y divide-[#e7e1d6]">
                {!list?.rows.length && <p className="py-5 text-sm text-[#455261]">No enquiries match these filters.</p>}
                {list?.rows.map((row) => <button key={row.id} type="button" onClick={() => { setSelectedId(row.id); setPageError(""); setNotice(""); }} aria-current={selectedId === row.id ? "true" : undefined} className={`grid min-h-20 gap-1 py-3 text-left ${selectedId === row.id ? "border-l-4 border-[#c9a45c] pl-3" : "hover:bg-[#faf8f3]"}`}>
                  <span className="flex flex-wrap items-center justify-between gap-2"><strong>{row.reference}</strong><span className="text-xs font-semibold">{row.status}</span></span>
                  <span className="text-sm">{row.client_name} · {row.service_title}</span>
                  <span className="text-xs text-[#455261]">{formatDate(row.created_at)} · {row.client_country}</span>
                </button>)}
              </div>
              {list && list.total > list.limit && <div className="mt-4 flex items-center justify-between border-t border-[#ddd7ca] pt-3 text-sm"><button type="button" className="min-h-10 underline disabled:opacity-40" disabled={page <= 1} onClick={() => setPage((value) => Math.max(1, value - 1))}>Previous</button><span>Page {page} of {Math.ceil(list.total / list.limit)}</span><button type="button" className="min-h-10 underline disabled:opacity-40" disabled={page * list.limit >= list.total} onClick={() => setPage((value) => value + 1)}>Next</button></div>}
            </section>
            <section className={panelClass} aria-labelledby="detail-title">
              {!detail ? <div><h2 id="detail-title" className="!text-2xl">Enquiry details</h2><p className="mt-2 text-sm text-[#455261]">Select a record to review its details, files, email history, and audit trail.</p></div> : <div className="grid gap-5">
                <div className="flex flex-wrap items-start justify-between gap-3"><div><p className="eyebrow">{detail.enquiry.service_title}</p><h2 id="detail-title" className="!text-2xl">{detail.enquiry.reference}</h2><p className="mt-1 text-sm text-[#455261]">Received {formatDate(detail.enquiry.created_at)}</p></div><span className="rounded-full border border-[#c9a45c] px-3 py-1 text-sm font-semibold">{detail.enquiry.status}</span></div>
                <dl className="grid gap-3 border-y border-[#ddd7ca] py-4 sm:grid-cols-2">{[
                  ["Client", detail.enquiry.client_name], ["Email", detail.enquiry.client_email],
                  ["Company", detail.enquiry.client_company || "Not provided"], ["Role", detail.enquiry.client_role || "Not provided"],
                  ["Phone", detail.enquiry.client_phone || "Not provided"], ["Country", detail.enquiry.client_country],
                ].map(([label, value]) => <div key={label} className="min-w-0"><dt className="text-xs font-bold uppercase tracking-wide text-[#455261]">{label}</dt><dd className="mt-1 wrap-anywhere text-sm">{value}</dd></div>)}</dl>
                <div><h3 className="text-lg font-semibold">Submitted details</h3><dl className="mt-2 grid gap-3 sm:grid-cols-2">{Object.entries(detail.enquiry.details).filter(([key]) => key !== "consent").map(([key, value]) => <div key={key} className="min-w-0"><dt className="text-xs font-bold uppercase tracking-wide text-[#455261]">{detailLabel(key)}</dt><dd className="mt-1 wrap-anywhere text-sm">{displayValue(value)}</dd></div>)}</dl></div>
                <div><h3 className="text-lg font-semibold">Supporting documents</h3>{detail.documents.length ? <ul className="mt-2 grid gap-2">{detail.documents.map((document) => <li key={document.id} className="flex flex-wrap items-center justify-between gap-3 rounded-sm border border-[#ddd7ca] p-3 text-sm"><span>{document.original_name} · {(document.file_size / 1024).toFixed(0)} KB</span><a className="min-h-10 content-center font-semibold underline" href={`/api/aurex/staff/enquiries/${encodeURIComponent(detail.enquiry.id)}/documents/${encodeURIComponent(document.id)}`}>Download securely</a></li>)}</ul> : <p className="mt-2 text-sm text-[#455261]">No documents attached.</p>}</div>
                <form className="grid gap-3 border-t border-[#ddd7ca] pt-4 sm:grid-cols-[220px_minmax(0,1fr)_auto]" onSubmit={saveReview}>
                  <label className="grid gap-1.5 text-sm font-semibold">Status<select className={fieldClass} value={status} onChange={(event) => setStatus(event.target.value)}>{statuses.map((value) => <option key={value}>{value}</option>)}</select></label>
                  <label className="grid gap-1.5 text-sm font-semibold sm:col-span-2">Internal note<textarea className={fieldClass} rows={2} maxLength={2000} value={note} onChange={(event) => setNote(event.target.value)} placeholder="Visible only to authorised AUREX staff" /></label>
                  <span />
                  <button className="button button-gold sm:col-span-2 sm:justify-self-start" disabled={busy}>Save review</button>
                </form>
                <form className="grid gap-3 border-t border-[#ddd7ca] pt-4" onSubmit={sendClientMessage}>
                  <div><h3 className="text-lg font-semibold">Send client update</h3><p className="text-sm text-[#455261]">Messages are delivered by email and retained in this enquiry’s communication history.</p></div>
                  <label className="grid gap-1.5 text-sm font-semibold">Message<textarea className={fieldClass} rows={4} maxLength={3000} required value={message} onChange={(event) => setMessage(event.target.value)} /></label>
                  <button className="button !bg-white !text-[#101d2b] sm:justify-self-start" disabled={busy}>Queue client email</button>
                </form>
                <div><h3 className="text-lg font-semibold">Email history</h3><ul className="mt-2 grid gap-2">{detail.emails.map((email) => <li key={email.id} className="rounded-sm bg-[#f5f2ea] p-3 text-sm"><strong>{email.kind.replaceAll("_", " ")}</strong> · {email.status} · to {email.recipient}<br /><span className="text-xs text-[#455261]">{email.subject} · {email.attempts} attempt(s){email.sent_at ? ` · sent ${formatDate(email.sent_at)}` : ""}</span>{email.kind === "staff_message" && <p className="mt-2 whitespace-pre-wrap border-t border-[#ddd7ca] pt-2">{email.text_body}</p>}{email.last_error && <span className="mt-1 block text-xs text-[#862c26]">{email.last_error}</span>}</li>)}</ul></div>
                <div><h3 className="text-lg font-semibold">Audit history</h3><ol className="mt-2 grid gap-2">{detail.events.map((event) => <li key={event.id} className="border-l-2 border-[#c9a45c] pl-3 text-sm"><strong>{event.action.replaceAll("_", " ")}</strong> · {event.actor_email || event.actor_type}<p className="text-xs text-[#455261]">{formatDate(event.created_at)}</p>{typeof event.details.note === "string" && <p className="mt-1 whitespace-pre-wrap">{event.details.note}</p>}{typeof event.details.from === "string" && <p className="mt-1 text-xs">Status: {event.details.from} → {String(event.details.to)}</p>}</li>)}</ol></div>
              </div>}
            </section>
          </div>
        </div>
      )}
    </section>
  </>;
}
