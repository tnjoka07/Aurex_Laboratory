import { lazy, Suspense, KeyboardEvent, ReactNode, useEffect, useRef, useState } from "react";
import { Brand } from "./components/Brand";
import { ButtonLink, RouteLink } from "./components/PageParts";
import { divisions as services, email, guides } from "./data/corporate";
import { legalPolicies } from "./data/legal";
import { landlineNumber, landlineTel, whatsappNumber, whatsappUrl } from "./data/contact";
import { siteRoutes } from "./data/siteRoutes";
import type { Route } from "./types";
import { routeHref } from "./utils/routes";
import HomePage from "./pages/home";
import AboutPage from "./pages/about";
import ServicesPage, { ServiceDetail } from "./pages/services";
import QualityPage from "./pages/quality";
import CertificatePage from "./pages/certificates";
import InternationalPage from "./pages/international";
import NewsPage from "./pages/news";
import ContactPage from "./pages/contact";
import CompliancePage from "./pages/compliance";
import ResponsiblePage from "./pages/responsible";
import GuidePage from "./pages/guides";
import LegalPolicyPage from "./pages/legal";
import EnquiryPage from "./pages/enquiry";
import { principalServices } from "./data/enquiryFields";
const StaffWorkspace = lazy(() => import("./pages/enquiry-admin"));
function EnquiryAdminPage() {
  return <Suspense fallback={<p className="section shell" role="status">Opening staff workspace…</p>}><StaffWorkspace /></Suspense>;
}

const routes: { id: Route; label: string }[] = [
  { id: "home", label: "Home" },
  { id: "about", label: "About AUREX" },
  { id: "services", label: "Services" },
  { id: "compliance", label: "Licensing & Compliance" },
  { id: "quality", label: "Quality & ISO" },
  { id: "certificates", label: "Certificate Verification" },
  { id: "international", label: "International Clients" },
  { id: "news", label: "News & Insights" },
  { id: "contact", label: "Contact" },
  { id: "request-a-service", label: "Request a Service" },
  { id: "enquiry-admin", label: "Staff Enquiries" },
  { id: "responsible", label: "Responsible Sourcing" },
  ...services.filter(({ route }) => route !== "international").map(({ route, title }) => ({ id: route, label: title })),
  { id: "suppliers", label: "For Suppliers" },
  { id: "buyers", label: "For Buyers" },
  { id: "privacy", label: "Privacy Policy" },
  { id: "cookies", label: "Cookie Policy" },
  { id: "terms", label: "Terms & Code of Conduct" },
];

const primary: Route[] = ["home", "about", "services", "compliance", "international", "news"];
const serviceMenuRoutes = ["trading", "verification", "sourcing", "international", "documentation"] as const;

type CookiePreferences = { necessary: true; functional: boolean; analytics: boolean; marketing: boolean };
const essentialOnly: CookiePreferences = { necessary: true, functional: false, analytics: false, marketing: false };
const acceptAllCookies: CookiePreferences = { necessary: true, functional: true, analytics: true, marketing: true };
const cookiePreferenceKey = "aurex-cookie-preference";

function loadCookiePreferences(): { preferences: CookiePreferences | null; storageAvailable: boolean } {
  try {
    const saved = localStorage.getItem(cookiePreferenceKey);
    if (!saved) return { preferences: null, storageAvailable: true };
    if (saved === "essential") return { preferences: essentialOnly, storageAvailable: true };
    const parsed: unknown = JSON.parse(saved);
    if (typeof parsed !== "object" || parsed === null) return { preferences: null, storageAvailable: true };
    const categories = (parsed as { categories?: unknown }).categories;
    if (typeof categories !== "object" || categories === null) return { preferences: null, storageAvailable: true };
    const values = categories as Record<string, unknown>;
    if (typeof values.necessary !== "boolean" || typeof values.functional !== "boolean" || typeof values.analytics !== "boolean" || typeof values.marketing !== "boolean") {
      return { preferences: null, storageAvailable: true };
    }
    return {
      preferences: { necessary: true, functional: values.functional, analytics: values.analytics, marketing: values.marketing },
      storageAvailable: true,
    };
  } catch {
    return { preferences: null, storageAvailable: false };
  }
}



function routeFromLocation(): Route {
  const hashCandidate = window.location.hash.replace(/^#\/?/, "").split("/")[0] as Route;
  if (window.location.hash && routes.some((route) => route.id === hashCandidate)) return hashCandidate;

  const basePath = new URL(import.meta.env.BASE_URL, window.location.origin).pathname;
  const relativePath = window.location.pathname.startsWith(basePath)
    ? window.location.pathname.slice(basePath.length)
    : window.location.pathname.replace(/^\/+/, "");
  const pathCandidate = relativePath.replace(/\/+$/, "") as Route;
  return routes.some((route) => route.id === pathCandidate) ? pathCandidate : "home";
}

function Header({ route }: { route: Route }) {
  const [open, setOpen] = useState(false);
  const [servicesOpen, setServicesOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    setOpen(false);
    setServicesOpen(false);
  }, [route]);
  useEffect(() => {
    const updateScrollState = () => setScrolled(window.scrollY > 24);
    updateScrollState();
    window.addEventListener("scroll", updateScrollState, { passive: true });
    return () => window.removeEventListener("scroll", updateScrollState);
  }, []);

  function closeNavigation() {
    setOpen(false);
    setServicesOpen(false);
  }

  function handleHeaderKeyDown(event: KeyboardEvent<HTMLElement>) {
    if (event.key !== "Escape") return;
    if (servicesOpen) {
      setServicesOpen(false);
      event.currentTarget.querySelector<HTMLButtonElement>(".nav-dropdown-toggle")?.focus();
    } else if (open) {
      setOpen(false);
      event.currentTarget.querySelector<HTMLButtonElement>(".menu-toggle")?.focus();
    }
  }

  return (
    <header className={`header ${route === "home" ? `hero-header${scrolled ? " is-scrolled" : ""}` : ""}`} onKeyDown={handleHeaderKeyDown}>
      <div className="nav-shell">
        <Brand />
        <button type="button" className="menu-toggle" onClick={() => setOpen((currentlyOpen) => !currentlyOpen)} aria-label="Toggle navigation" aria-controls="primary-navigation" aria-expanded={open}><i /><i /><i /></button>
        <nav id="primary-navigation" aria-label="Main navigation" className={open ? "open" : ""}>
          {primary.map((id) => id === "services" ? (
            <div className={`nav-dropdown${servicesOpen ? " open" : ""}`} key={id}>
              <div className="nav-dropdown-trigger">
                <RouteLink route="services" current={route === "services" || services.some((service) => service.route === route)} onClick={closeNavigation} className={route === "services" || services.some((service) => service.route === route) ? "active" : ""}>Services</RouteLink>
                <button type="button" className="nav-dropdown-toggle" aria-label="Toggle services menu" aria-controls="services-menu" aria-expanded={servicesOpen} onClick={() => setServicesOpen((currentlyOpen) => !currentlyOpen)}>
                  <svg aria-hidden="true" viewBox="0 0 12 8"><path d="m1 1 5 5 5-5" /></svg>
                </button>
              </div>
              <div id="services-menu" className="nav-dropdown-menu" aria-label="Service pages">
                <RouteLink route="services" current={route === "services"} onClick={closeNavigation}><strong>Our principal services</strong></RouteLink>
                {serviceMenuRoutes.map((id, index) => <RouteLink key={id} route={id} className="!min-h-11 !whitespace-normal" current={route === id} onClick={closeNavigation}>{principalServices[index]}</RouteLink>)}
              </div>
            </div>
          ) : (
            <RouteLink key={id} route={id} current={route === id} onClick={closeNavigation} className={route === id ? "active" : ""}>{id === "international" ? "Export facilitation" : routes.find((item) => item.id === id)?.label}</RouteLink>
          ))}
          <RouteLink route="contact" current={route === "contact"} onClick={closeNavigation} className="nav-contact">Contact</RouteLink>
          <RouteLink route="request-a-service" current={route === "request-a-service"} onClick={closeNavigation} className="nav-contact">Request a service</RouteLink>
        </nav>
        <ButtonLink route="request-a-service" secondary={route !== "home"}>Request a service ↗</ButtonLink>
      </div>
    </header>
  );
}

function CookiePreferencesModal({ initialPreferences, storageAvailable, onSave, onClose }: { initialPreferences: CookiePreferences; storageAvailable: boolean; onSave: (preferences: CookiePreferences) => boolean; onClose: () => void }) {
  const [preferences, setPreferences] = useState(initialPreferences);
  const [storageError, setStorageError] = useState(false);
  const closeButton = useRef<HTMLButtonElement>(null);
  const previousFocus = useRef<HTMLElement | null>(null);
  useEffect(() => {
    previousFocus.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeButton.current?.focus();
    return () => {
      document.body.style.overflow = previousOverflow;
      if (previousFocus.current?.isConnected) previousFocus.current.focus();
      else document.querySelector<HTMLElement>("#main")?.focus({ preventScroll: true });
    };
  }, []);

  function handleDialogKeyDown(event: KeyboardEvent<HTMLElement>) {
    if (event.key === "Escape") {
      onClose();
      return;
    }
    if (event.key !== "Tab") return;
    const focusable = Array.from(event.currentTarget.querySelectorAll<HTMLElement>('button:not([disabled]), [href], [tabindex]:not([tabindex="-1"])'));
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (!first || !last) return;
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  function save(next: CookiePreferences) {
    setPreferences(next);
    if (!onSave(next)) setStorageError(true);
    else onClose();
  }

  return (
    <div className="cookie-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <section className="cookie-dialog" role="dialog" aria-modal="true" aria-labelledby="cookie-dialog-title" onKeyDown={handleDialogKeyDown}>
        <div className="cookie-dialog-heading"><div><p className="eyebrow">Your choice</p><h2 id="cookie-dialog-title">Cookie preferences</h2></div><button ref={closeButton} type="button" className="cookie-close" onClick={onClose} aria-label="Close cookie preferences">×</button></div>
        <p className="cookie-dialog-intro">Choose which optional categories this browser may use. Your selection is saved here and can be changed later from the footer.</p>
        <div className="cookie-options">
          <article className="cookie-option"><div><h3>Strictly necessary</h3><p>Stores your consent choice so this notice works consistently. Always active; it cannot be switched off here.</p></div><span className="cookie-always">Always active</span></article>
          {([
            ["functional", "Functional", "Remember convenience preferences such as language or display settings. No optional functional tools are currently active."],
            ["analytics", "Analytics", "Measure visits and interactions to improve the site. No analytics tracker is currently loaded."],
            ["marketing", "Marketing", "Measure campaigns or personalise advertising. No marketing tracker is currently loaded."],
          ] as const).map(([key, title, description]) => <article className="cookie-option" key={key}><div><h3>{title}</h3><p>{description}</p></div><button type="button" role="switch" aria-label={`${title} cookies`} aria-checked={preferences[key]} className={`cookie-switch ${preferences[key] ? "is-on" : ""}`} onClick={() => setPreferences((current) => ({ ...current, [key]: !current[key] }))}><span /></button></article>)}
        </div>
        {(!storageAvailable || storageError) && <p className="cookie-storage-warning" role="status">Your browser is blocking site storage. This choice will apply only until you leave or reload this page.</p>}
        <div className="cookie-dialog-actions"><button type="button" className="cookie-action cookie-action-secondary" onClick={() => save(essentialOnly)}>Reject all</button><button type="button" className="cookie-action cookie-action-secondary" onClick={() => save(acceptAllCookies)}>Accept all</button><button type="button" className="cookie-action cookie-action-primary" onClick={() => save(preferences)}>Save preferences</button></div>
        <p className="cookie-dialog-footnote">At present, optional trackers are not installed on this site. Selecting an optional category does not activate a service that is not configured.</p>
      </section>
    </div>
  );
}

function CookieBanner({ storageAvailable, onAcceptAll, onRejectAll, onManage }: { storageAvailable: boolean; onAcceptAll: () => void; onRejectAll: () => void; onManage: () => void }) {
  return (
    <aside className="cookie-banner" aria-label="Cookie preferences banner">
      <div className="cookie-banner-copy"><p className="eyebrow">Your privacy matters</p><h2>Choose how this site uses cookies</h2><p>Essential storage keeps the site and your choice working. Optional categories are off until you choose them.</p><RouteLink route="privacy">Privacy Policy</RouteLink><span aria-hidden="true"> · </span><RouteLink route="cookies">Cookie Policy</RouteLink></div>
      {!storageAvailable && <p className="cookie-storage-warning" role="status">Site storage is blocked; your choice may not persist after this visit.</p>}
      <div className="cookie-banner-actions"><button type="button" onClick={onAcceptAll}>Accept all</button><button type="button" onClick={onRejectAll}>Reject all</button><button type="button" onClick={onManage}>Manage</button></div>
    </aside>
  );
}

function Footer({ onCookieSettings }: { onCookieSettings: () => void }) {
  const groups: { name: string; ids: Route[] }[] = [
    { name: "Company", ids: ["about", "compliance", "responsible", "news"] },
    { name: "Services", ids: ["services", "trading", "verification", "international", "sourcing", "documentation"] },
    { name: "Resources", ids: ["suppliers", "buyers", "quality", "certificates", "contact", "request-a-service"] },
  ];
  return <footer className="site-footer"><div className="shell"><div className="footer-main"><div className="footer-brand"><Brand compact /><p>The Gold Standard of Trust.</p><a href={`mailto:${email}`}>{email}</a><a href={`tel:${landlineTel}`}>Landline: {landlineNumber}</a>{whatsappUrl && <a href={whatsappUrl} target="_blank" rel="noopener noreferrer">WhatsApp: +{whatsappNumber}</a>}<div className="footer-socials" aria-label="AUREX social media channels"><span>Follow AUREX</span><div><span aria-label="LinkedIn profile coming soon" title="LinkedIn profile coming soon">in</span><span aria-label="Facebook profile coming soon" title="Facebook profile coming soon">f</span><span aria-label="X profile coming soon" title="X profile coming soon">X</span></div><small>Official profile links coming soon.</small></div></div>{groups.map((group) => <div className="footer-group" key={group.name}><h2>{group.name}</h2><ul>{group.ids.map((id) => <li key={id}><RouteLink route={id}>{id === "international" ? "Export Facilitation" : routes.find((item) => item.id === id)?.label}</RouteLink></li>)}</ul></div>)}<div className="footer-group footer-legal"><h2>Legal</h2><ul><li><RouteLink route="compliance">Legal information</RouteLink></li><li><RouteLink route="privacy">Privacy Policy</RouteLink></li><li><RouteLink route="cookies">Cookie Policy</RouteLink></li><li><RouteLink route="terms">Terms & Code of Conduct</RouteLink></li><li><button type="button" onClick={onCookieSettings}>Cookie settings</button></li></ul></div></div><div className="footer-bottom"><span>© {new Date().getFullYear()} AUREX Laboratories Limited.</span><span>Responsible trade. Documented decisions.</span></div></div></footer>;
}

const pages: Partial<Record<Route, () => ReactNode>> = {
  home: HomePage,
  about: AboutPage,
  services: ServicesPage,
  quality: QualityPage,
  certificates: CertificatePage,
  international: InternationalPage,
  news: NewsPage,
  contact: ContactPage,
  "request-a-service": EnquiryPage,
  "enquiry-admin": EnquiryAdminPage,
  compliance: CompliancePage,
  responsible: ResponsiblePage,
};

export default function App() {
  const [route, setRoute] = useState<Route>(routeFromLocation);
  const main = useRef<HTMLElement>(null);
  const initial = useRef(true);
  const [cookieConsent, setCookieConsent] = useState(loadCookiePreferences);
  const [cookieSettingsOpen, setCookieSettingsOpen] = useState(false);
  const cookiesSaved = cookieConsent.preferences !== null && cookieConsent.storageAvailable;

  function saveCookiePreferences(preferences: CookiePreferences) {
    let storageAvailable = true;
    try {
      localStorage.setItem(cookiePreferenceKey, JSON.stringify({ version: 1, categories: preferences }));
    } catch {
      storageAvailable = false;
    }
    setCookieConsent({ preferences, storageAvailable });
    return storageAvailable;
  }

  useEffect(() => {
    const update = () => { setRoute(routeFromLocation()); window.scrollTo({ top: 0, behavior: "instant" }); };
    window.addEventListener("popstate", update);
    if (window.location.hash.startsWith("#/")) {
      window.history.replaceState(null, "", routeHref(route));
    }
    return () => window.removeEventListener("popstate", update);
  }, []);
  useEffect(() => {
    const metadata = siteRoutes.find((item) => item.id === route);
    const label = routes.find((item) => item.id === route)?.label;
    document.title = metadata?.title ?? `${label} | AUREX Laboratories`;
    const description = document.querySelector<HTMLMetaElement>('meta[name="description"]');
    if (metadata && description) description.content = metadata.description;
    const canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (metadata && canonical) canonical.href = new URL(metadata.path, window.location.origin).toString();
    if (!initial.current) main.current?.focus({ preventScroll: true });
    initial.current = false;
  }, [route]);
  const Page = pages[route];
  const service = services.find((item) => item.route === route);
  return <><a href="#main" onClick={(event) => { event.preventDefault(); main.current?.focus(); }} className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[90] focus:bg-white focus:p-3">Skip to main content</a><Header route={route} /><main key={route} id="main" ref={main} tabIndex={-1}>{Page ? <Page /> : service ? <ServiceDetail service={service} /> : route in legalPolicies ? <LegalPolicyPage page={route as keyof typeof legalPolicies} saved={cookiesSaved} onOpenCookieSettings={() => setCookieSettingsOpen(true)} /> : <GuidePage page={route as keyof typeof guides} />}</main><Footer onCookieSettings={() => setCookieSettingsOpen(true)} />
    {!cookiesSaved && <CookieBanner storageAvailable={cookieConsent.storageAvailable} onAcceptAll={() => saveCookiePreferences(acceptAllCookies)} onRejectAll={() => saveCookiePreferences(essentialOnly)} onManage={() => setCookieSettingsOpen(true)} />}
    {cookieSettingsOpen && <CookiePreferencesModal initialPreferences={cookieConsent.preferences ?? essentialOnly} storageAvailable={cookieConsent.storageAvailable} onSave={saveCookiePreferences} onClose={() => setCookieSettingsOpen(false)} />}
    {whatsappUrl && <a aria-label="Chat with AUREX on WhatsApp (opens in a new tab)" className="whatsapp-float" href={whatsappUrl} target="_blank" rel="noopener noreferrer"><svg aria-hidden="true" width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65"><path d="M21 11.5a9 9 0 0 1-13.3 8L3 21l1.5-4.5A9 9 0 1 1 21 11.5Z" /><path strokeLinecap="round" strokeLinejoin="round" d="M9 7.5 7.5 8c-.5 3 4 7.5 7.5 7.5l1-1.5-3-1.5-.8 1c-1.6-.7-2.4-1.5-3.1-3l1-.8L9 7.5Z" /></svg><span>Chat with us</span></a>}
  </>;
}
