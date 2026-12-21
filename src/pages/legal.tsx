import { cookieInventory, legalPolicies, policyRevisionDate, type PolicyBlock } from "../data/legal";
import { email } from "../data/corporate";
import { landlineNumber, landlineTel, whatsappNumber } from "../data/contact";
import { RouteLink } from "../components/PageParts";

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
    `Landline: ${landlineNumber}`,
    `WhatsApp enquiries: +${whatsappNumber}`,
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

export default function LegalPolicyPage({ page, saved, onOpenCookieSettings }: { page: keyof typeof legalPolicies; saved: boolean; onOpenCookieSettings: () => void }) {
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
                <span>Landline: <a href={`tel:${landlineTel}`}>{landlineNumber}</a></span>
                <span>WhatsApp enquiries: +{whatsappNumber}</span>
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