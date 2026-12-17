import { FormEvent, KeyboardEvent, PointerEvent as ReactPointerEvent, ReactNode, useEffect, useRef, useState } from "react";
import { divisions as services, email, guides, permit, permitStatus, pillars } from "./corporate";
import { cookieInventory, legalPolicies, policyRevisionDate, PolicyBlock } from "./legal";
import { siteRoutes } from "./siteRoutes";

type Route =
  | "home"
  | "about"
  | "services"
  | "quality"
  | "certificates"
  | "international"
  | "news"
  | "contact"
  | "compliance"
  | "responsible"
  | typeof services[number]["route"]
  | keyof typeof guides
  | keyof typeof legalPolicies;

type IconName =
  | "target"
  | "shield"
  | "gear"
  | "globe"
  | "bars"
  | "atom"
  | "mountain"
  | "building"
  | "flask"
  | "check";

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
  { id: "responsible", label: "Responsible Sourcing" },
  ...services.filter(({ route }) => route !== "international").map(({ route, title }) => ({ id: route, label: title })),
  { id: "suppliers", label: "For Suppliers" },
  { id: "buyers", label: "For Buyers" },
  { id: "privacy", label: "Privacy Policy" },
  { id: "cookies", label: "Cookie Policy" },
  { id: "terms", label: "Terms & Code of Conduct" },
];

const primary: Route[] = ["home", "about", "services", "compliance", "international", "news"];
const industryAssetRevision = "20261217-lfs";
const industryAssetUrl = (file: string) => `${import.meta.env.BASE_URL}industry/${file}?v=${industryAssetRevision}`;
const heroSlides = [
  { file: "mining-machinery.png", alt: "Excavator working at an open-pit mining site", caption: "Open-pit operations · representative imagery" },
  { file: "mining-investment-event.png", alt: "Speaker at a mining investment conference in Nairobi", caption: "Mining partnerships · representative imagery" },
  { file: "mineral-processing-fieldwork.png", alt: "Workers sorting material at a mineral processing site", caption: "Mineral processing · representative imagery" },
  { file: "mining-sector-speaker.png", alt: "Speaker wearing a hard hat and reflective vest at an outdoor mining event", caption: "Industry voices · representative imagery" },
] as const;
type CookiePreferences = { necessary: true; functional: boolean; analytics: boolean; marketing: boolean };
const essentialOnly: CookiePreferences = { necessary: true, functional: false, analytics: false, marketing: false };
const acceptAllCookies: CookiePreferences = { necessary: true, functional: true, analytics: true, marketing: true };
const cookiePreferenceKey = "aurex-cookie-preference";
const whatsappNumber = String(import.meta.env.VITE_WHATSAPP_NUMBER ?? "254708433268").replace(/[\s+()-]/g, "");
const whatsappUrl = /^[1-9]\d{7,14}$/.test(whatsappNumber)
  ? `https://wa.me/${whatsappNumber}?text=${encodeURIComponent("Hello AUREX, I would like to discuss a precious-metals service enquiry.")}` : "";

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

function Photo({ name, alt, eager = false }: { name: string; alt: string; eager?: boolean }) {
  const [failed, setFailed] = useState(false);
  return failed ? <div className="grid h-full min-h-32 w-full place-items-center bg-[#1c3042] p-5 text-center text-sm text-white">Industry photo unavailable</div>
    : <img src={industryAssetUrl(`${name}.jpg`)} alt={alt} loading={eager ? "eager" : "lazy"} onError={() => setFailed(true)} />;
}

const qualityItems = [
  ["Traceable samples", "Unique identification and documented custody from receipt through reporting."],
  ["Controlled methods", "Approved procedures, review points and method-specific quality controls."],
  ["Competent personnel", "Role-based authorization, training records and ongoing competency assessment."],
  ["Defensible results", "Technical review, controlled reporting and retained analytical records."],
];

function Icon({ name, size = 36 }: { name: IconName; size?: number }) {
  const p = { width: size, height: size, viewBox: "0 0 48 48", fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  const shapes: Record<IconName, ReactNode> = {
    target: <><circle cx="24" cy="24" r="15" /><circle cx="24" cy="24" r="7" /><path d="M24 4v8M24 36v8M4 24h8M36 24h8" /></>,
    shield: <><path d="M24 4 39 10v11c0 10-6 18-15 23C15 39 9 31 9 21V10l15-6Z" /><path d="m17 24 5 5 10-12" /></>,
    gear: <><circle cx="24" cy="24" r="7" /><path d="m20 5-1 6-5 2-5-3-4 7 5 4v6l-5 4 4 7 6-3 5 2 1 6h8l1-6 5-2 5 3 4-7-5-4v-6l5-4-4-7-6 3-5-2-1-6h-8Z" /></>,
    globe: <><circle cx="24" cy="24" r="19" /><path d="M5 24h38M24 5c6 5 9 12 9 19s-3 14-9 19c-6-5-9-12-9-19s3-14 9-19ZM9 14h30M9 34h30" /></>,
    bars: <><path d="M7 34h34l-4 7H11l-4-7ZM12 16h12l-3 6H9l3-6Zm15-8h12l-3 6H24l3-6Z" /><path d="m8 31 8-10 8 10 8-10 8 10" /></>,
    atom: <><circle cx="24" cy="24" r="3" fill="currentColor" /><ellipse cx="24" cy="24" rx="19" ry="8" /><ellipse cx="24" cy="24" rx="19" ry="8" transform="rotate(60 24 24)" /><ellipse cx="24" cy="24" rx="19" ry="8" transform="rotate(120 24 24)" /></>,
    mountain: <><path d="m4 39 14-24 7 12 5-8 14 20H4Z" /><path d="m14 22 4 4 3-4M27 25l3 3 3-4" /></>,
    building: <><path d="M7 40h34M11 36h26M14 18v18M22 18v18M30 18v18M38 18v18M9 15h30L24 6 9 15Z" /></>,
    flask: <><path d="M18 5h12M21 5v14L9 39c-1 2 1 4 3 4h24c2 0 4-2 3-4L27 19V5" /><path d="M15 32h18" /></>,
    check: <><circle cx="24" cy="24" r="19" /><path d="m15 24 6 6 13-14" /></>,
  };
  return <svg {...p} aria-hidden="true">{shapes[name]}</svg>;
}

function Brand({ compact = false }: { compact?: boolean }) {
  return (
    <RouteLink route="home" className={`brand ${compact ? "compact" : ""}`} ariaLabel="AUREX Laboratories home">
      <img className="brand-logo" src={`${import.meta.env.BASE_URL}brand/aurex-lockup-horizontal-gold-ivory.svg`} alt="AUREX Laboratories" />
    </RouteLink>
  );
}

function routeHref(route: Route): string {
  const base = import.meta.env.BASE_URL;
  return route === "home" ? base : `${base}${route}/`;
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

function RouteLink({ route, children, className = "", ariaLabel, current, onClick }: { route: Route; children: ReactNode; className?: string; ariaLabel?: string; current?: boolean; onClick?: () => void }) {
  return <a href={routeHref(route)} className={className} aria-label={ariaLabel} aria-current={current ? "page" : undefined} onClick={onClick}>{children}</a>;
}

function ButtonLink({ route, children, secondary = false }: { route: Route; children: ReactNode; secondary?: boolean }) {
  return <RouteLink route={route} className={secondary ? "button button-secondary" : "button button-gold"}>{children}</RouteLink>;
}

function PageHero({ eyebrow, title, intro }: { eyebrow: string; title: string; intro: string }) {
  return (
    <section className="page-hero">
      <div className="page-hero-lines" />
      <div className="shell">
        <p className="eyebrow">{eyebrow}</p>
        <h1>{title}</h1>
        <p>{intro}</p>
      </div>
    </section>
  );
}

function HomePage() {
  const [activeSlide, setActiveSlide] = useState(0);
  const [isSlideshowPaused, setIsSlideshowPaused] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  useEffect(() => {
    const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const updateMotionPreference = () => setPrefersReducedMotion(motionPreference.matches);
    updateMotionPreference();
    motionPreference.addEventListener("change", updateMotionPreference);
    return () => motionPreference.removeEventListener("change", updateMotionPreference);
  }, []);

  useEffect(() => {
    if (isSlideshowPaused || prefersReducedMotion) return;
    const interval = window.setInterval(() => {
      setActiveSlide((current) => (current + 1) % heroSlides.length);
    }, 6500);
    return () => window.clearInterval(interval);
  }, [isSlideshowPaused, prefersReducedMotion]);

  function moveSlide(direction: number) {
    setIsSlideshowPaused(true);
    setActiveSlide((current) => (current + direction + heroSlides.length) % heroSlides.length);
  }

  function moveHero(event: ReactPointerEvent<HTMLElement>) {
    if (event.pointerType === "touch" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const bounds = event.currentTarget.getBoundingClientRect();
    const offsetX = (event.clientX - bounds.left - bounds.width / 2) / bounds.width;
    const offsetY = (event.clientY - bounds.top - bounds.height / 2) / bounds.height;
    event.currentTarget.style.setProperty("--hero-shift-x", `${offsetX * -12}px`);
    event.currentTarget.style.setProperty("--hero-shift-y", `${offsetY * -8}px`);
  }

  function resetHero(event: ReactPointerEvent<HTMLElement>) {
    event.currentTarget.style.setProperty("--hero-shift-x", "0px");
    event.currentTarget.style.setProperty("--hero-shift-y", "0px");
  }

  return (
    <>
      <section className="home-hero" onPointerMove={moveHero} onPointerLeave={resetHero}>
        <div className="home-hero-slides" role="img" aria-label={heroSlides[activeSlide].alt}>
          {heroSlides.map((slide, index) => (
            <img
              key={slide.file}
              className={`home-hero-image${activeSlide === index ? " is-active" : ""}`}
              src={industryAssetUrl(slide.file)}
              alt=""
              aria-hidden="true"
              loading={index === 0 ? "eager" : "lazy"}
              fetchPriority={index === 0 ? "high" : "auto"}
            />
          ))}
        </div>
        <div className="home-hero-shade" aria-hidden="true" />
        <div className="home-hero-content">
          <p className="home-hero-eyebrow"><span />Kenya · Precious Metals<span /></p>
          <h1 className="home-title">The Gold Standard<br /><em>of Trust.</em></h1>
          <p className="home-hero-intro">Precious-metals trading, gold verification coordination and export facilitation grounded in documented transactions and applicable approvals.</p>
          <div className="actions home-hero-actions"><ButtonLink route="services">Explore our services <span>→</span></ButtonLink><ButtonLink route="compliance" secondary>Licensing & compliance</ButtonLink></div>
          <a className="home-hero-scroll" href="#home-content">SCROLL <svg aria-hidden="true" viewBox="0 0 24 28"><path d="M12 2v20m-7-7 7 7 7-7" /></svg></a>
        </div>
        <div className="home-hero-controls" role="group" aria-label="Hero slideshow controls">
          <button type="button" aria-label="Previous hero image" onClick={() => moveSlide(-1)}>
            <svg aria-hidden="true" viewBox="0 0 24 24"><path d="m15 5-7 7 7 7" /></svg>
          </button>
          <span className="home-hero-slide-count" aria-hidden="true">{String(activeSlide + 1).padStart(2, "0")} / {String(heroSlides.length).padStart(2, "0")}</span>
          <button
            type="button"
            aria-label={prefersReducedMotion ? "Automatic slideshow disabled by reduced-motion preference" : isSlideshowPaused ? "Resume automatic slideshow" : "Pause automatic slideshow"}
            aria-pressed={isSlideshowPaused || prefersReducedMotion}
            disabled={prefersReducedMotion}
            onClick={() => setIsSlideshowPaused((paused) => !paused)}
          >
            {isSlideshowPaused || prefersReducedMotion
              ? <svg aria-hidden="true" viewBox="0 0 24 24"><path d="m8 5 11 7-11 7z" /></svg>
              : <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M8 5v14M16 5v14" /></svg>}
          </button>
          <button type="button" aria-label="Next hero image" onClick={() => moveSlide(1)}>
            <svg aria-hidden="true" viewBox="0 0 24 24"><path d="m9 5 7 7-7 7" /></svg>
          </button>
        </div>
        <p className="home-hero-caption">{heroSlides[activeSlide].caption}</p>
      </section>
      <section id="home-content" aria-label="Our three pillars" className="border-b border-[#ddd7ca] bg-[#f5f2ea]">
        <div className="shell grid md:grid-cols-3">
          {pillars.map((pillar) => <RouteLink key={pillar.route} route={pillar.route} className="flex min-w-0 items-start gap-4 border-b border-[#ddd7ca] py-5 hover:bg-white/60 md:border-r md:border-b-0 md:px-5 md:first:pl-0 md:last:border-r-0"><span className="shrink-0 pt-1 text-[#795819]"><Icon name={pillar.icon} size={29} /></span><span className="grow"><strong className="block text-lg">{pillar.title}</strong><span className="text-sm text-[#455261]">{pillar.text}</span></span><span aria-hidden="true">↗</span></RouteLink>)}
        </div>
      </section>
      <section className="section shell home-imagery">
        <SectionHeader eyebrow="Industry perspective" title="A closer look at the landscape" />
        <div className="home-image-grid">
          {[
            ["quarry.png", "Open-pit mine landscape", "Mining context"],
            ["gold-nuggets.png", "Gold nuggets on a dark surface", "Precious metals"],
            ["mine-aerial.png", "Aerial view of a mine site", "Supply-chain context"],
          ].map(([file, alt, label], index) => (
            <figure key={file}>
              <img src={industryAssetUrl(file)} alt={alt} loading="lazy" />
              <figcaption><span>0{index + 1}</span><strong>{label}</strong></figcaption>
            </figure>
          ))}
        </div>
        <p className="home-image-note">Representative industry photography. Images do not depict AUREX facilities, staff or contracted operations.</p>
      </section>
      <section className="section shell">
        <SectionHeader eyebrow="Our capabilities" title="From sourcing to documented trade" link="View all services" route="services" />
        <div className="service-grid">
          {services.map((service) => <ServiceCard key={service.title} service={service} />)}
        </div>
      </section>
      <section className="home-approach">
        <div className="shell">
          <div className="home-approach-heading"><p className="eyebrow">A considered approach</p><h2>Clear steps make better decisions possible.</h2><p>Precious-metals transactions involve different people, evidence and permissions. We help keep those responsibilities visible from the first discussion to the final record.</p></div>
          <div className="home-approach-grid">
            {[["01", "Understand the requirement", "Start with the material, intended transaction, counterparties and decision you need to make. A defined scope helps identify the right questions before commitments are made."], ["02", "Review evidence and roles", "Connect lot identifiers, origin records, weight, assay scope and commercial terms. Confirm which tasks belong to AUREX and which require an independent facility or authorised party."], ["03", "Agree the next step", "Document responsibilities, approvals, timing and acceptance conditions. No shipment should proceed without written instructions from the responsible parties."]].map(([number, title, text]) => <article key={number}><span>{number}</span><h3>{title}</h3><p>{text}</p></article>)}
          </div>
        </div>
      </section>
      <section className="home-assurance section shell">
        <div><p className="eyebrow">Built on clear boundaries</p><h2>Confidence comes from knowing what has—and has not—been verified.</h2><p>We communicate the scope of the information available, distinguish preliminary screening from laboratory assay, and avoid treating a permit or a single sample report as proof of matters it does not cover.</p><ButtonLink route="compliance">Review licensing information →</ButtonLink></div>
        <div className="home-assurance-list">{[["A permit has a defined scope", "Review the named holder, authorised activity, dates and complete conditions with the issuing authority."], ["A sample result has a defined scope", "Match the report to the sample identifier and ask the issuing facility about its method and limitations."], ["An export needs its own checks", "Confirm the authorised exporter, destination rules and required approvals before goods move across borders."]].map(([title, text]) => <article key={title}><Icon name="check" size={25} /><div><h3>{title}</h3><p>{text}</p></div></article>)}</div>
      </section>
      <section className="split-story">
        <div className="story-image"><Photo name="analyst" alt="Representative laboratory environment" /><span>Representative industry photography</span></div>
        <div className="story-copy"><p className="eyebrow">About AUREX</p><h2>A Kenyan base. A clear approach to trade.</h2><p>AUREX focuses on documented transactions, attention to mineral origin and independent verification where appropriate. We separate the role of a dealer from the roles of testing facilities, authorised exporters and government authorities.</p><ButtonLink route="about">Learn about AUREX</ButtonLink></div>
        <div className="quality-panel"><Icon name="shield" size={54} /><div><p className="eyebrow">Licensing & compliance</p><h2>Know the scope of the permit.</h2><p>Mineral Dealer’s Permit DP/2026/0103 lists local gold buying and selling as the permitted activity. Its stated expiry is 31 December 2026.</p><ButtonLink route="compliance" secondary>Read permit details</ButtonLink></div></div>
      </section>
      <section className="sector-band shell">
        <p className="eyebrow">Work with AUREX</p>
        <div className="!flex flex-wrap justify-center gap-4">{([["suppliers", "For suppliers"], ["buyers", "For buyers"], ["responsible", "Responsible sourcing"], ["certificates", "Verify a certificate"]] as const).map(([route, label]) => <RouteLink key={route} route={route} className="inline-flex min-h-11 items-center gap-2 border-b border-[#c9a45c] font-bold">{label} →</RouteLink>)}</div>
      </section>
      <CtaBand />
    </>
  );
}

function SectionHeader({ eyebrow, title, link, route }: { eyebrow: string; title: string; link?: string; route?: Route }) {
  return <div className="section-heading"><div><p className="eyebrow">{eyebrow}</p><h2>{title}</h2></div>{link && route && <RouteLink route={route}>{link} <span>→</span></RouteLink>}</div>;
}

function ServiceCard({ service, detailed = false }: { service: typeof services[number]; detailed?: boolean }) {
  return (
    <article className={`service-card ${detailed ? "detailed" : ""}`}>
      {service.image ? <div className="card-image"><Photo name={service.image} alt="" /><small className="absolute bottom-3 left-3 bg-[#101d2b] px-2 py-1 text-sm text-white">Industry photography</small><span><Icon name={service.icon} size={25} /></span></div>
        : <div className="card-image grid place-items-center bg-[#101d2b] text-[#e3c98b]"><svg aria-hidden="true" viewBox="0 0 320 200" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 size-full opacity-30"><path d="M-25 185 145 15h90L65 185zm95 0L240 15h90L160 185zm95 0L335 15h90L255 185z" fill="none" stroke="currentColor" /></svg><div className="relative grid size-20 place-items-center rounded-full border border-[#c9a45c] bg-[#101d2b]"><Icon name={service.icon} size={40} /></div></div>}
      <div className="card-copy"><h3>{service.title}</h3><p>{service.summary}</p>{detailed && <p className="detail">{service.detail}</p>}<RouteLink route={service.route} className="inline-flex min-h-11 items-center gap-2 self-start">Explore service <span>→</span></RouteLink></div>
    </article>
  );
}

function AboutPage() {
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

function ServicesPage() {
  return (
    <>
      <PageHero eyebrow="Our services" title="Five divisions. One documented process." intro="Explore local gold trading, verification coordination, sourcing, trade documentation and export facilitation." />
      <section className="section shell">
        <div className="notice"><Icon name="shield" size={28} /><p><strong>Confirm scope before proceeding.</strong> Activities depend on applicable permissions, the material and counterparties involved, qualified third-party capacity where needed, and written acceptance.</p></div>
        <div className="service-grid service-grid-large">{services.map((service) => <ServiceCard key={service.title} service={service} detailed />)}</div>
      </section>
      <section className="process section pale"><div className="shell"><SectionHeader eyebrow="How it works" title="From enquiry to agreed next steps" /><div className="four-grid steps">{["Define the requirement", "Review documents and permissions", "Agree scope and responsibilities", "Record the outcome"].map((step, i) => <div key={step}><b>0{i + 1}</b><h3>{step}</h3></div>)}</div></div></section>
      <CtaBand />
    </>
  );
}

function QualityPage() {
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

type CertificateResult = { status: "valid" | "revoked" | "expired" | "not-found" | "error"; number?: string; issued?: string; message?: string };

function CertificatePage() {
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
        <aside className="verify-help"><Icon name="shield" size={45} /><h3>Controlled statuses</h3><ul><li><b>Valid</b> — current record matches</li><li><b>Revoked</b> — certificate withdrawn</li><li><b>Expired</b> — validity period ended</li><li><b>Not found</b> — no matching live record</li></ul><p>Do not accept screenshots or this page alone as proof. Contact AUREX if details differ from the original certificate.</p></aside>
      </section>
    </>
  );
}

function InternationalPage() {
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

const articles = [
  { category: "Technical insight", title: "What to include in a precious-metals assay request", excerpt: "Define the sample, the decision the result needs to support and the required reporting scope.", detail: "Provide the lot identifier, material description, approximate weight and target analytes. Ask how representative samples are obtained, whether screening or laboratory analysis is appropriate, and what units and uncertainty the facility can report.", route: "verification" },
  { category: "Trade guidance", title: "Questions to resolve before an international shipment", excerpt: "Assign export, import and custody responsibilities before discussing dispatch.", detail: "Check the destination and material restrictions, identify who holds each required approval, and agree written instructions for packaging, labelling, documentation and receipt. Do not rely on a local dealing permit as proof of export authority.", route: "international" },
  { category: "Quality", title: "Understanding an analytical report", excerpt: "Use the issuer, sample identifiers and testing scope to interpret the results.", detail: "Match the sample identifier to the lot records and check the date, method, units and issuing laboratory. Confirm authenticity with the issuer or its records service. A report for one sample is not a guarantee for other material.", route: "certificates" },
  { category: "Trade guidance", title: "What belongs in a gold transaction register?", excerpt: "Link the mineral name, weight and price to the supporting records for the same lot.", detail: "Keep the relevant purchase and sale records consistent with the weights, invoices and any assay references. Discrepancies should be resolved before treating the records as evidence of the transaction.", route: "documentation" },
] as const;

function NewsPage() {
  const [filter, setFilter] = useState("All");
  const categories = ["All", ...new Set(articles.map((article) => article.category))];
  const shown = filter === "All" ? articles : articles.filter((article) => article.category === filter);
  return (
    <>
      <PageHero eyebrow="News & insights" title="Practical guidance for precious-metals trade." intro="Read about verification, trade documentation and the checks to make before sending material." />
      <section className="section shell">
        <div className="filter-row" aria-label="Filter insights">{categories.map((category) => <button key={category} type="button" aria-pressed={filter === category} onClick={() => setFilter(category)} className={filter === category ? "active" : ""}>{category}</button>)}</div>
        <p className="sr-only" role="status">{shown.length} insights shown</p>
        <div className="three-grid news-grid">{shown.map((article) => <article key={article.title}><span className="mb-4">{article.category}</span><h2>{article.title}</h2><p>{article.excerpt}</p><details className="mt-4 border-t border-[#ddd7ca]"><summary className="min-h-11 cursor-pointer py-3 font-bold">Read guidance</summary><p>{article.detail}</p><RouteLink route={article.route} className="mt-2 inline-flex min-h-11 items-center font-bold underline">Explore related page →</RouteLink></details></article>)}</div>
      </section>
      <CtaBand />
    </>
  );
}

function ContactPage() {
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

function Field({ label, name, type = "text", required = false }: { label: string; name: string; type?: string; required?: boolean }) {
  return <label>{label}<input name={name} type={type} maxLength={160} required={required} autoComplete={name === "phone" ? "tel" : name} /></label>;
}

function ContentSections({ sections }: { sections: ReadonlyArray<readonly [string, string]> }) {
  return <div className="grid gap-5">{sections.map(([title, text]) => <article key={title} className="border-l-2 border-[#c9a45c] bg-[#f5f2ea] p-5 sm:p-7"><h2 className="mb-2 !text-xl font-semibold">{title}</h2><p className="text-[#455261]">{text}</p></article>)}</div>;
}

function ServiceDetail({ service }: { service: typeof services[number] }) {
  return <><PageHero eyebrow="Our services" title={service.title} intro={service.summary} /><section className="section shell"><div className="notice"><Icon name={service.icon} size={26} /><p>{service.detail}</p></div><ContentSections sections={service.topics} /><div className="actions mt-7"><ButtonLink route="contact">Discuss your requirements →</ButtonLink><RouteLink route="services" className="inline-flex min-h-11 items-center font-semibold underline">All services</RouteLink></div></section><CtaBand /></>;
}

function CompliancePage() {
  const documents = [
    ["Mineral Dealer’s Permit", "Request an approved, redacted public copy."],
    ["Certificate of Incorporation", "Request a copy for company verification."],
    ["KRA PIN Certificate", "Request through a confirmed compliance channel; not available as a public download."],
    ["Company Profile", "Request the approved company profile."],
  ];
  return <><PageHero eyebrow="Legal & regulatory" title="Compliance, Licensing & Verification" intro="Review the mineral dealing permit details, what the permit covers, and what must be verified separately." />
    <section className="section shell">
      <div className="grid items-start gap-8 lg:grid-cols-[1.2fr_0.8fr]">
        <div className="border border-[#ddd7ca]"><div className="bg-[#f5f2ea] p-5 sm:p-7"><img className="regulatory-logo" src={`${import.meta.env.BASE_URL}brand/aurex-lockup-horizontal-navy.svg`} alt="AUREX Laboratories" /><p className="eyebrow">Republic of Kenya</p><h2>Mineral Dealer’s Permit</h2><span className="status status-pending">{permitStatus()}</span></div><dl>{permit.map(([label, value]) => <div key={label} className="grid gap-1 border-t border-[#e5dfd3] px-5 py-3 sm:grid-cols-[0.8fr_1.2fr] sm:gap-4 sm:px-7"><dt className="font-semibold">{label}</dt><dd>{value}</dd></div>)}</dl></div>
        <div className="grid gap-5"><div className="bg-[#101d2b] p-6 text-white sm:p-8"><Icon name="shield" size={38} /><h2 className="mt-4 !text-2xl">Local gold dealing only</h2><p>The permit describes local buying and selling of gold subject to applicable Kenyan law and permit conditions. It does not establish export authorisation, laboratory accreditation, government endorsement or authority to issue government export certificates.</p></div><div className="notice !mb-0"><Icon name="target" size={25} /><p>These are the supplied permit particulars, not a live confirmation of standing. Confirm the full permit conditions, including remaining pages, and any renewal directly before relying on it.</p></div></div>
      </div>
    </section>
    <section className="section pale"><div className="shell"><SectionHeader eyebrow="Due diligence" title="Check each permission independently" /><ContentSections sections={[
      ["Local mineral dealing", "Check the permit holder, authorised activity, dates and full permit conditions. Transaction records should include mineral names, weights and prices."],
      ["Technical verification", "Confirm the performing facility, methodology, reporting scope and any claimed accreditation with independent evidence."],
      ["Cross-border trade", "Identify the authorised exporter and obtain applicable approvals before arranging transport. AUREX does not claim its dealing permit provides export authority."],
    ]} /><div className="mt-5 flex flex-wrap gap-x-6 gap-y-2">{([["quality", "Quality & accreditation"], ["certificates", "Certificate verification"], ["responsible", "Responsible sourcing"]] as const).map(([route, label]) => <RouteLink key={route} route={route} className="inline-flex min-h-11 items-center font-bold underline">{label} →</RouteLink>)}</div></div></section>
    <section className="section shell"><SectionHeader eyebrow="Document centre" title="Request corporate documents" /><p className="mb-5 max-w-3xl">The licensing statement is available on this page. Other records are provided only where approved for release; no unredacted files, signatures or precise site coordinates are published here.</p><div className="grid gap-4 sm:grid-cols-2">{documents.map(([title, desc]) => <article className="border border-[#ddd7ca] p-5" key={title}><h3 className="mb-2 font-semibold">{title}</h3><p>{desc}</p><a className="mt-2 inline-flex min-h-11 items-center font-bold underline" href={`mailto:${email}?subject=${encodeURIComponent(`Document request: ${title}`)}`} aria-label={`Request ${title} by email`}>Request by email →</a></article>)}</div></section>
  </>;
}

function ResponsiblePage() {
  return <><PageHero eyebrow="Sustainability & responsible sourcing" title="Know the source. Keep the record." intro="Responsible sourcing starts by understanding who supplied the material, where it came from, and how it moved." /><section className="section shell"><ContentSections sections={[
    ["Know the counterparty", "Establish the legal identity and authority of buyers and suppliers. Review relevant permits and agree who is responsible for each part of the engagement."],
    ["Document mineral origin", "Ask for evidence of origin and custody history. Check that records identify the same material and parties throughout the transaction."],
    ["Consider environmental and social risks", "Discuss relevant sourcing risks and seek supporting evidence where appropriate. This statement does not claim certification to a sustainability standard."],
    ["Keep reconciled records", "Preserve consistent lot identifiers, mineral names, weights and prices. Resolve unexplained discrepancies before progressing."],
  ]} /><div className="mt-7"><ButtonLink route="suppliers">Supplier guidance →</ButtonLink></div></section><CtaBand /></>;
}

function GuidePage({ page }: { page: keyof typeof guides }) {
  const guide = guides[page];
  return <><PageHero eyebrow={guide.eyebrow} title={guide.title} intro={guide.intro} /><section className="section shell"><div className="max-w-4xl"><ContentSections sections={guide.sections} /><div className="mt-7"><ButtonLink route="contact">Contact AUREX →</ButtonLink></div></div></section></>;
}

function PolicyParagraph({ text }: { text: string }) {
  const odpcUrl = "https://www.odpc.go.ke";
  const parts = text.split(odpcUrl);
  return <p>{parts[0]}{parts.length > 1 && <><a href={odpcUrl} target="_blank" rel="noopener noreferrer">{odpcUrl}</a>{parts.slice(1).join(odpcUrl)}</>}</p>;
}

function policyBlockToMarkdown(block: PolicyBlock, depth = 2): string {
  const heading = `${"#".repeat(Math.min(depth, 6))} ${block.heading}`;
  const paragraphs = block.paragraphs ?? [];
  const bullets = block.bullets?.map((item) => `- ${item}`) ?? [];
  const subsections = block.subsections?.map((item) => policyBlockToMarkdown(item, depth + 1)) ?? [];
  return [heading, ...paragraphs, ...bullets, ...subsections].join("\n\n");
}

function downloadPolicyMarkdown(page: keyof typeof legalPolicies) {
  const policy = legalPolicies[page];
  const related = [
    ["privacy", "Privacy Policy"],
    ["cookies", "Cookie Policy"],
    ["terms", "Terms of Use & Code of Conduct"],
  ] as const;
  const sections = policy.sections.map((section) => {
    const markdown = policyBlockToMarkdown(section);
    if (page !== "cookies" || !section.heading.startsWith("3.")) return markdown;
    const rows = cookieInventory.map((item) => `| ${item.name} | ${item.provider} | ${item.purpose} | ${item.duration} | ${item.choice} |`);
    return `${markdown}\n\n### Current inventory\n\n| Name / storage | Provider | Purpose | Duration | Choice |\n| --- | --- | --- | --- | --- |\n${rows.join("\n")}`;
  });
  const metadata = [
    `![AUREX Laboratories](/brand/aurex-lockup-horizontal-navy.svg)`,
    `**AUREX Laboratories Limited**`,
    `Postal address: P.O. Box 1487-00618, Nairobi, Kenya`,
    `Operating location: Lolgorian Town, along Kilgoris–Lolgorian Road, Narok County, Kenya`,
    `WhatsApp enquiries: +254 708 433 268`,
    `Website: https://www.aurexlaboratories.com`,
    `Email: ${email}`,
    `**Effective Date:** ${policyRevisionDate}  \n**Last Updated:** ${policyRevisionDate}`,
  ];
  const relatedLinks = related.map(([key, title]) => `[${title}](https://www.aurexlaboratories.com/${key}/)`).join(" · ");
  const markdown = [
    `# ${policy.title.toUpperCase()}`,
    ...metadata,
    `## About this document`,
    policy.intro,
    `**Related policies:** ${relatedLinks}`,
    ...sections,
  ].join("\n\n");
  const url = URL.createObjectURL(new Blob([markdown], { type: "text/markdown;charset=utf-8" }));
  const anchor = document.createElement("a");
  anchor.href = url;
  const filename = page === "terms" ? "terms-of-use-code-of-conduct" : page === "cookies" ? "cookie" : "privacy";
  anchor.download = `aurex-${filename}-policy.md`;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function PolicyContent({ section }: { section: PolicyBlock }) {
  return (
    <article className="policy-section">
      <h2>{section.heading}</h2>
      {section.paragraphs?.map((paragraph, index) => <PolicyParagraph key={index} text={paragraph} />)}
      {section.bullets && <ul>{section.bullets.map((item) => <li key={item}>{item}</li>)}</ul>}
      {section.subsections?.map((subsection) => (
        <section className="policy-subsection" key={subsection.heading}>
          <h3>{subsection.heading}</h3>
          {subsection.paragraphs?.map((paragraph, index) => <PolicyParagraph key={index} text={paragraph} />)}
          {subsection.bullets && <ul>{subsection.bullets.map((item) => <li key={item}>{item}</li>)}</ul>}
        </section>
      ))}
    </article>
  );
}

function LegalPolicyPage({ page, saved, onOpenCookieSettings }: { page: keyof typeof legalPolicies; saved: boolean; onOpenCookieSettings: () => void }) {
  const policy = legalPolicies[page];
  return (
    <>
      <section className="policy-masthead">
        <div className="shell">
          <div className="policy-organization">
            <img className="policy-logo" src={`${import.meta.env.BASE_URL}brand/aurex-lockup-horizontal-navy.svg`} alt="AUREX Laboratories" />
            <div className="policy-contact-block">
              <strong>AUREX Laboratories Limited</strong>
              <address>
                <span>Postal: P.O. Box 1487-00618, Nairobi, Kenya</span>
                <span>Operating location: Lolgorian Town, along Kilgoris–Lolgorian Road, Narok County</span>
                <span>WhatsApp enquiries: +254 708 433 268</span>
                <a href="https://www.aurexlaboratories.com">www.aurexlaboratories.com</a>
                <a href={`mailto:${email}`}>{email}</a>
              </address>
            </div>
          </div>
          <div className="policy-document-heading">
            <p className="eyebrow">{policy.eyebrow}</p>
            <h1>{policy.title}</h1>
            <div className="policy-dates">
              <span><strong>Effective date:</strong> {policyRevisionDate}</span>
              <span><strong>Last updated:</strong> {policyRevisionDate}</span>
            </div>
            <p>{policy.intro}</p>
            <div className="policy-export-actions">
              <button type="button" onClick={() => downloadPolicyMarkdown(page)}>Download Markdown</button>
              <button type="button" onClick={() => window.print()}>Print / Save as PDF</button>
            </div>
          </div>
        </div>
      </section>
      <section className="section shell policy-document">
        <nav className="policy-related" aria-label="Related legal policies">
          <span>Related policies</span>
          <RouteLink route="privacy" current={page === "privacy"}>Privacy Policy</RouteLink>
          <RouteLink route="cookies" current={page === "cookies"}>Cookie Policy</RouteLink>
          <RouteLink route="terms" current={page === "terms"}>Terms & Code of Conduct</RouteLink>
        </nav>
        <div className="policy-sections">
          {policy.sections.map((section) => (
            <div key={section.heading}>
              <PolicyContent section={section} />
              {page === "cookies" && section.heading.startsWith("3.") && (
                <article className="policy-section policy-inventory-section">
                  <h3>Current inventory</h3>
                  <div className="policy-table-wrap">
                    <table className="policy-inventory">
                      <thead><tr><th scope="col">Name / storage</th><th scope="col">Provider</th><th scope="col">Purpose</th><th scope="col">Duration</th><th scope="col">Choice</th></tr></thead>
                      <tbody>{cookieInventory.map((item) => <tr key={item.name}><th scope="row">{item.name}</th><td>{item.provider}</td><td>{item.purpose}</td><td>{item.duration}</td><td>{item.choice}</td></tr>)}</tbody>
                    </table>
                  </div>
                  <p className="policy-table-note">We will review this inventory whenever website features or providers change. No analytics or advertising trackers are currently configured.</p>
                </article>
              )}
            </div>
          ))}
        </div>
        {page === "cookies" && (
          <div className="policy-cookie-controls">
            <div><h2>Manage your cookie choices</h2><p role="status">{saved ? "A preference is saved in this browser. You can review or change it." : "No preference is saved yet. Optional categories remain off."}</p></div>
            <button type="button" className="button button-gold" onClick={onOpenCookieSettings}>Open cookie preferences</button>
          </div>
        )}
      </section>
    </>
  );
}

function CtaBand() {
  return <section className="cta-band"><div><p className="eyebrow">Start with the right scope</p><h2>Let’s discuss your requirements.</h2></div><ButtonLink route="contact">Request a service <span>→</span></ButtonLink></section>;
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
                <RouteLink route="services" current={route === "services"} onClick={closeNavigation}>All services</RouteLink>
                {services.map((service) => <RouteLink key={service.route} route={service.route} current={route === service.route} onClick={closeNavigation}>{service.title}</RouteLink>)}
              </div>
            </div>
          ) : (
            <RouteLink key={id} route={id} current={route === id} onClick={closeNavigation} className={route === id ? "active" : ""}>{id === "international" ? "Export facilitation" : routes.find((item) => item.id === id)?.label}</RouteLink>
          ))}
          <RouteLink route="contact" current={route === "contact"} onClick={closeNavigation} className="nav-contact">Contact / Request a service</RouteLink>
        </nav>
        <ButtonLink route="contact" secondary={route !== "home"}>Request a service ↗</ButtonLink>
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
    { name: "Resources", ids: ["suppliers", "buyers", "quality", "certificates", "contact"] },
  ];
  return <footer className="site-footer"><div className="shell"><div className="footer-main"><div className="footer-brand"><Brand compact /><p>The Gold Standard of Trust.</p><a href={`mailto:${email}`}>{email}</a></div>{groups.map((group) => <div className="footer-group" key={group.name}><h2>{group.name}</h2><ul>{group.ids.map((id) => <li key={id}><RouteLink route={id}>{id === "international" ? "Export Facilitation" : routes.find((item) => item.id === id)?.label}</RouteLink></li>)}</ul></div>)}<div className="footer-group footer-legal"><h2>Legal</h2><ul><li><RouteLink route="compliance">Legal information</RouteLink></li><li><RouteLink route="privacy">Privacy Policy</RouteLink></li><li><RouteLink route="cookies">Cookie Policy</RouteLink></li><li><RouteLink route="terms">Terms & Code of Conduct</RouteLink></li><li><button type="button" onClick={onCookieSettings}>Cookie settings</button></li></ul></div></div><div className="footer-bottom"><span>© {new Date().getFullYear()} AUREX Laboratories Limited.</span><span>Responsible trade. Documented decisions.</span></div></div></footer>;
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
