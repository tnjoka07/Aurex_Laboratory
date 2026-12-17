export const email = "info@aurexlaboratories.com";

export const pillars = [
  { route: "compliance", icon: "shield", title: "Regulatory standing", text: "Understand the scope and limits of the Kenyan Mineral Dealer’s Permit." },
  { route: "verification", icon: "flask", title: "Technical verification", text: "Coordinate weighing, screening and independent assay where appropriate." },
  { route: "international", icon: "globe", title: "International trade", text: "Plan documentation and authorised export channels before any shipment." },
] as const;

export const permit = [
  ["Permit holder", "AUREX Laboratories Limited"],
  ["Permit type", "Mineral Dealer’s Permit"],
  ["Registration number", "DP/2026/0103"],
  ["Issuing authority", "Republic of Kenya – Ministry responsible for Mining"],
  ["Governing legislation", "Mining Act No. 12 of 2016"],
  ["Issue date", "8 December 2026"],
  ["Expiry date", "31 December 2026"],
  ["Activity stated on permit", "Buying and selling gold locally"],
  ["Operating location", "Lolgorian Town, along Kilgoris–Lolgorian Road"],
  ["Administrative area", "Kilgoris Ward, Trans Mara West, Narok County"],
  ["Postal address", "P.O. Box 1487-00618, Nairobi, Kenya"],
];

export function permitStatus(now = new Date()) {
  const date = new Intl.DateTimeFormat("sv-SE", { timeZone: "Africa/Nairobi", year: "numeric", month: "2-digit", day: "2-digit" }).format(now);
  if (date < "2026-12-08") return "Stated issue date has not arrived";
  if (date > "2026-12-31") return "Past stated expiry · renewal not shown";
  return "Within stated dates · confirm current standing";
}

export const divisions = [
  { route: "trading", icon: "bars", image: "gold", title: "Precious Metals Trading", summary: "Local gold transactions with documented counterparties, material and commercial terms.", detail: "Within the applicable permit conditions. The supplied permit does not cover other minerals or gold exports.", topics: [["Counterparty review", "Confirm the legal identity, authority and relevant licence of each participant before agreeing terms."], ["Material and terms", "Agree the lot identifier, weight, testing basis, pricing and any acceptance conditions in writing."], ["Transaction record", "Record the mineral name, weight and price with the purchase or sale documentation."]] },
  { route: "verification", icon: "flask", image: "lab", title: "Gold Verification & Assay Coordination", summary: "Weight checks, preliminary screening and independent assay coordination.", detail: "Confirm the performing facility, method, sample requirements and scope before submitting material.", topics: [["Initial assessment", "Identify the material and lot, document weight, and agree which questions a test needs to answer."], ["Screening versus assay", "XRF may be useful as a surface screening technique. When representative measurement is needed, discuss sampling and an appropriate laboratory method such as fire assay with a qualified facility."], ["Reporting", "Review the issuing facility, sample identifier, test method, units and applicable scope. Results apply to the tested sample; they do not guarantee an entire consignment."]] },
  { route: "international", icon: "globe", image: "", title: "Export Facilitation", summary: "Documentation and coordination with appropriately authorised exporters and logistics providers.", detail: "No export authority is implied by the Mineral Dealer’s Permit. Each proposed shipment requires separate checks.", topics: [["Eligibility", "Confirm the material, destination and parties before establishing a route."], ["Documentation", "Identify applicable approvals and required commercial, origin and customs records."], ["Logistics", "Wait for written dispatch instructions from the appropriate party."]] },
  { route: "sourcing", icon: "mountain", image: "", title: "Mineral Sourcing & Supply Chain", summary: "Supplier introductions, origin documentation and procurement coordination.", detail: "Sourcing discussions are subject to counterparty checks, traceability and applicable permissions.", topics: [["Supplier onboarding", "Start with legal entity details, the material offered and relevant licensing information."], ["Origin and custody", "Ask for records linking the material to its source and describing transfers between parties."], ["Unresolved information", "Pause the engagement if origin, licences or material records cannot be reconciled."]] },
  { route: "documentation", icon: "shield", image: "", title: "Trade Documentation & Compliance Support", summary: "Commercial records, transaction registers and supporting verification documents.", detail: "Coordination does not replace approval from the issuing government authority or advice from a qualified professional.", topics: [["Transaction register", "Keep the mineral name, weight and price alongside the lot reference and the relevant purchase or sales records."], ["Supporting documentation", "Cross-reference weight notes, assay records and invoices so parties can reconcile the same lot."], ["Approval boundaries", "Confirm which documents must be supplied or issued by authorised counterparties, laboratories or government authorities."]] },
] as const;

export const guides = {
  suppliers: { eyebrow: "Work with AUREX", title: "For suppliers", intro: "Start with a clear description of the material, commercial objective and supporting records.", sections: [["Prepare the introduction", "Share your organisation, location, approximate lot size and material type. Identify the relevant licences and origin records you can provide."], ["Confirm a secure document channel", "Do not send IDs, banking details or sensitive licence copies in a first message. Request a confirmed channel for due-diligence documents."], ["Agree next steps in writing", "Confirm the scope of review, who will perform any assessment, and whether material can be accepted. Do not dispatch without instructions."]] },
  buyers: { eyebrow: "Work with AUREX", title: "For buyers", intro: "Define the material, evidence and transaction conditions required before proceeding.", sections: [["Share your buying criteria", "State the material and approximate quantity, the intended market, and the verification and documentation needed for your decision."], ["Review evidence for the same lot", "Compare origin records, weights and assay identifiers. Confirm reporting scope with the issuing laboratory and counterparty authority with relevant sources."], ["Separate purchase from export", "Where goods are to cross borders, agree who is responsible for obtaining approvals, logistics and customs documentation before committing."]] },
} as const;
