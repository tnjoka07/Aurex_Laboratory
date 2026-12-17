type BrandProps = { compact?: boolean };

export function Brand({ compact = false }: BrandProps) {
  return (
    <a
      href={import.meta.env.BASE_URL}
      className={`brand ${compact ? "compact" : ""}`}
      aria-label="AUREX Laboratories home"
    >
      <img
        className="brand-logo"
        src={`${import.meta.env.BASE_URL}brand/aurex-lockup-horizontal-gold-ivory.svg`}
        alt="AUREX Laboratories"
      />
    </a>
  );
}
