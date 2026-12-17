import { useEffect, useState, type PointerEvent as ReactPointerEvent } from "react";
import { divisions as services, pillars } from "../data/corporate";
import { industryAssetUrl } from "../data/assets";
import { ButtonLink, CtaBand, RouteLink, SectionHeader, ServiceCard } from "../components/PageParts";
import { Icon } from "../components/Icon";
import { Photo } from "../components/Photo";

const heroSlides = [
  { file: "mining-machinery.png", alt: "Excavator working at an open-pit mining site", caption: "Open-pit operations · representative imagery" },
  { file: "mining-investment-event.png", alt: "Speaker at a mining investment conference in Nairobi", caption: "Mining partnerships · representative imagery" },
  { file: "mineral-processing-fieldwork.png", alt: "Workers sorting material at a mineral processing site", caption: "Mineral processing · representative imagery" },
  { file: "mining-sector-speaker.png", alt: "Speaker wearing a hard hat and reflective vest at an outdoor mining event", caption: "Industry voices · representative imagery" },
] as const;

export default function HomePage() {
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
