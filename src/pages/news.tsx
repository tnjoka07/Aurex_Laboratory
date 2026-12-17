import { useState } from "react";
import { CtaBand, PageHero, RouteLink } from "../components/PageParts";

const articles = [
  { category: "Technical insight", title: "What to include in a precious-metals assay request", excerpt: "Define the sample, the decision the result needs to support and the required reporting scope.", detail: "Provide the lot identifier, material description, approximate weight and target analytes. Ask how representative samples are obtained, whether screening or laboratory analysis is appropriate, and what units and uncertainty the facility can report.", route: "verification" },
  { category: "Trade guidance", title: "Questions to resolve before an international shipment", excerpt: "Assign export, import and custody responsibilities before discussing dispatch.", detail: "Check the destination and material restrictions, identify who holds each required approval, and agree written instructions for packaging, labelling, documentation and receipt. Do not rely on a local dealing permit as proof of export authority.", route: "international" },
  { category: "Quality", title: "Understanding an analytical report", excerpt: "Use the issuer, sample identifiers and testing scope to interpret the results.", detail: "Match the sample identifier to the lot records and check the date, method, units and issuing laboratory. Confirm authenticity with the issuer or its records service. A report for one sample is not a guarantee for other material.", route: "certificates" },
  { category: "Trade guidance", title: "What belongs in a gold transaction register?", excerpt: "Link the mineral name, weight and price to the supporting records for the same lot.", detail: "Keep the relevant purchase and sale records consistent with the weights, invoices and any assay references. Discrepancies should be resolved before treating the records as evidence of the transaction.", route: "documentation" },
] as const;

export default function NewsPage() {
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
