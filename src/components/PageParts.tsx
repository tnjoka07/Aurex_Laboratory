import type { ReactNode } from "react";
import { divisions as services } from "../data/corporate";
import type { Route } from "../types";
import { routeHref } from "../utils/routes";
import { Icon } from "./Icon";
import { Photo } from "./Photo";

export function RouteLink({
  route,
  children,
  className = "",
  ariaLabel,
  current,
  onClick,
}: {
  route: Route;
  children: ReactNode;
  className?: string;
  ariaLabel?: string;
  current?: boolean;
  onClick?: () => void;
}) {
  return (
    <a
      href={routeHref(route)}
      className={className}
      aria-label={ariaLabel}
      aria-current={current ? "page" : undefined}
      onClick={onClick}
    >
      {children}
    </a>
  );
}

export function ButtonLink({
  route,
  children,
  secondary = false,
}: {
  route: Route;
  children: ReactNode;
  secondary?: boolean;
}) {
  return (
    <RouteLink route={route} className={secondary ? "button button-secondary" : "button button-gold"}>
      {children}
    </RouteLink>
  );
}

export function PageHero({ eyebrow, title, intro }: { eyebrow: string; title: string; intro: string }) {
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

export function SectionHeader({
  eyebrow,
  title,
  link,
  route,
}: {
  eyebrow: string;
  title: string;
  link?: string;
  route?: Route;
}) {
  return (
    <div className="section-heading">
      <div>
        <p className="eyebrow">{eyebrow}</p>
        <h2>{title}</h2>
      </div>
      {link && route && (
        <RouteLink route={route}>
          {link} <span>→</span>
        </RouteLink>
      )}
    </div>
  );
}

export function ServiceCard({ service, detailed = false }: { service: typeof services[number]; detailed?: boolean }) {
  return (
    <article className={`service-card ${detailed ? "detailed" : ""}`}>
      {service.image ? (
        <div className="card-image">
          <Photo name={service.image} alt="" />
          <small className="absolute bottom-3 left-3 bg-[#101d2b] px-2 py-1 text-sm text-white">Industry photography</small>
          <span>
            <Icon name={service.icon} size={25} />
          </span>
        </div>
      ) : (
        <div className="card-image grid place-items-center bg-[#101d2b] text-[#e3c98b]">
          <svg aria-hidden="true" viewBox="0 0 320 200" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 size-full opacity-30">
            <path d="M-25 185 145 15h90L65 185zm95 0L240 15h90L160 185zm95 0L335 15h90L255 185z" fill="none" stroke="currentColor" />
          </svg>
          <div className="relative grid size-20 place-items-center rounded-full border border-[#c9a45c] bg-[#101d2b]">
            <Icon name={service.icon} size={40} />
          </div>
        </div>
      )}
      <div className="card-copy">
        <h3>{service.title}</h3>
        <p>{service.summary}</p>
        {detailed && <p className="detail">{service.detail}</p>}
        <RouteLink route={service.route} className="inline-flex min-h-11 items-center gap-2 self-start">
          Explore service <span>→</span>
        </RouteLink>
      </div>
    </article>
  );
}

export function Field({
  label,
  name,
  type = "text",
  required = false,
}: {
  label: string;
  name: string;
  type?: string;
  required?: boolean;
}) {
  return (
    <label>
      {label}
      <input name={name} type={type} maxLength={160} required={required} autoComplete={name === "phone" ? "tel" : name} />
    </label>
  );
}

export function ContentSections({ sections }: { sections: ReadonlyArray<readonly [string, string]> }) {
  return (
    <div className="grid gap-5">
      {sections.map(([title, text]) => (
        <article key={title} className="border-l-2 border-[#c9a45c] bg-[#f5f2ea] p-5 sm:p-7">
          <h2 className="mb-2 !text-xl font-semibold">{title}</h2>
          <p className="text-[#455261]">{text}</p>
        </article>
      ))}
    </div>
  );
}

export function CtaBand() {
  return (
    <section className="cta-band">
      <div>
        <p className="eyebrow">Start with the right scope</p>
        <h2>Let’s discuss your requirements.</h2>
      </div>
      <ButtonLink route="contact">
        Request a service <span>→</span>
      </ButtonLink>
    </section>
  );
}
