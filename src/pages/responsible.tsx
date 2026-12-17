import { ButtonLink, ContentSections, CtaBand, PageHero } from "../components/PageParts";

export default function ResponsiblePage() {
  return <><PageHero eyebrow="Sustainability & responsible sourcing" title="Know the source. Keep the record." intro="Responsible sourcing starts by understanding who supplied the material, where it came from, and how it moved." /><section className="section shell"><ContentSections sections={[
    ["Know the counterparty", "Establish the legal identity and authority of buyers and suppliers. Review relevant permits and agree who is responsible for each part of the engagement."],
    ["Document mineral origin", "Ask for evidence of origin and custody history. Check that records identify the same material and parties throughout the transaction."],
    ["Consider environmental and social risks", "Discuss relevant sourcing risks and seek supporting evidence where appropriate. This statement does not claim certification to a sustainability standard."],
    ["Keep reconciled records", "Preserve consistent lot identifiers, mineral names, weights and prices. Resolve unexplained discrepancies before progressing."],
  ]} /><div className="mt-7"><ButtonLink route="suppliers">Supplier guidance →</ButtonLink></div></section><CtaBand /></>;
}
