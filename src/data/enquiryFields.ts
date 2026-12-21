export const services = {
  BUY: { title: "Gold Buying", summary: "For verified gold suppliers seeking to sell gold to AUREX.", label: "Seller type", options: ["Producer", "Licensed dealer", "Other supplier"] },
  SEL: { title: "Gold Selling", summary: "For buyers seeking to purchase gold offered by AUREX.", label: "Purchase objective", options: ["Trial purchase", "One-off purchase", "Recurring purchases"] },
  VER: { title: "Gold Verification & Assay", summary: "Material verification and independent assay coordination.", label: "Verification required", options: ["Weight verification", "XRF screening coordination", "Fire assay coordination", "Not sure yet"] },
  SRC: { title: "Gold Sourcing", summary: "Supplier identification, source verification and sourcing coordination.", label: "Sourcing requirement", options: ["One-off procurement", "Recurring supply", "Supplier introduction"] },
  TRD: { title: "Gold Trading", summary: "Documented local gold buying and selling, subject to the scope and validity of AUREX’s Mineral Dealer’s Permit.", label: "Trading arrangement", options: ["One-off transaction", "Ongoing supply arrangement", "General trading enquiry"] },
  EXP: { title: "Export Facilitation", summary: "Export documentation support and coordination, subject to applicable export permits and regulatory approvals.", label: "Destination Country", options: [] },
  DOC: { title: "Trade Documentation & Compliance", summary: "Transaction documentation, due diligence and regulatory compliance support.", label: "Support required", options: ["Transaction documentation", "Counterparty due diligence", "Regulatory documentation", "Other"] },
  LIC: { title: "Licence & Corporate Document Requests", summary: "Request company registration, the Mineral Dealer’s Permit or other corporate documentation.", label: "Document requested", options: ["Mineral Dealer’s Permit", "Certificate of Incorporation", "Company profile", "Other corporate document"] },
  GEN: { title: "General Business Enquiry", summary: "Partnerships, institutional enquiries and other business communications.", label: "Enquiry topic", options: ["Partnership", "Institutional enquiry", "Other business enquiry"] },
} as const
export type Service = keyof typeof services
export const principalServices = [
  "Licensed gold mineral trading",
  "Gold verification and independent assay coordination",
  "Gold sourcing and supply chain coordination",
  "Mineral export facilitation and documentation",
  "Transaction compliance and due diligence",
] as const
export const origins = ["Kenya", "Ghana", "Tanzania", "Uganda", "South Africa", "Zimbabwe", "Zambia", "DRC", "Sudan", "South Sudan", "Mali", "Burkina Faso", "Guinea", "Côte d’Ivoire", "Senegal", "Liberia", "Sierra Leone", "Mauritania", "Niger", "Nigeria", "Ethiopia", "Eritrea", "Central African Republic", "Cameroon", "Gabon", "Republic of the Congo", "Namibia", "Botswana", "Mozambique", "Madagascar", "Other African country", "Outside Africa", "Origin not yet established"] as const
export const priorityDestinations = ["AE","CH","IN","CN","HK","SG","SA","QA","GB","TR","ZA","KE","US"]
const isoCodes = ("AD AE AF AG AI AL AM AO AQ AR AS AT AU AW AX AZ BA BB BD BE BF BG BH BI BJ BL BM BN BO BQ BR BS BT BV BW BY BZ CA CC CD CF CG CH CI CK CL CM CN CO CR CU CV CW CX CY CZ DE DJ DK DM DO DZ EC EE EG EH ER ES ET FI FJ FK FM FO FR GA GB GD GE GF GG GH GI GL GM GN GP GQ GR GS GT GU GW GY HK HM HN HR HT HU ID IE IL IM IN IO IQ IR IS IT JE JM JO JP KE KG KH KI KM KN KP KR KW KY KZ LA LB LC LI LK LR LS LT LU LV LY MA MC MD ME MF MG MH MK ML MM MN MO MP MQ MR MS MT MU MV MW MX MY MZ NA NC NE NF NG NI NL NO NP NR NU NZ OM PA PE PF PG PH PK PL PM PN PR PS PT PW PY QA RE RO RS RU RW SA SB SC SD SE SG SH SI SJ SK SL SM SN SO SR SS ST SV SX SY SZ TC TD TF TG TH TJ TK TL TM TN TO TR TT TV TW TZ UA UG UM US UY UZ VA VC VE VG VI VN VU WF WS XK YE YT ZA ZM ZW").split(" ")
const regionNames = new Intl.DisplayNames(["en"], { type: "region" })
const marketNames: Record<string, string> = { AE: "United Arab Emirates (UAE)", HK: "Hong Kong", TR: "Turkey", OTHER: "Other country" }
export const destinationLabel = (code: string) => marketNames[code] ?? (isoCodes.includes(code) ? regionNames.of(code) ?? code : code)
export const destinations = [...priorityDestinations, ...isoCodes.filter((code) => !priorityDestinations.includes(code)).sort((a, b) => destinationLabel(a).localeCompare(destinationLabel(b), "en")), "OTHER"]
export const sourceTypes = ["Licensed large-scale mine", "Licensed artisanal or small-scale producer", "Registered gold dealer", "Other"]
export const evidenceTypes = ["Mining licence", "Dealer documentation", "Export documentation", "Other supporting evidence", "Not yet available"]
export const verificationOptions = ["Verified", "Pending verification", "Not yet verified"]
export const transactionTypes = ["Domestic sale within Kenya", "International sale", "Export to an overseas buyer", "Buyer has not yet been identified", "Enquiry only"]
export const isGoldTransaction = (service: Service) => service !== "LIC" && service !== "GEN"
export const weightLabel = (service: Service) => service === "BUY" ? "Estimated quantity for sale" : service === "SEL" ? "Intended purchase quantity" : "Estimated weight"
export const tradeFields = {
  purity: { label: "Gold purity (karat)", limit: 40 },
  purityRequirement: { label: "Gold purity requirement", limit: 100 },
  goldLocation: { label: "Current location of the gold", limit: 160 },
  seller: { label: "Seller’s name or company", limit: 160 },
  ownership: { label: "Proof of ownership and origin", limit: 240 },
  price: { label: "Expected selling price (currency and unit)", limit: 100 },
  capacity: { label: "Purchasing capacity (quantity and frequency)", limit: 160 },
  originRegion: { label: "Mine, mining area, province or region", limit: 240 },
  sourceType: { label: "Source type", limit: 100 },
  originEvidence: { label: "Origin documentation", limit: 100 },
  supplierVerification: { label: "Supplier verification (self-reported)", limit: 100 },
  destination: { label: "Destination Country", limit: 5 },
  destinationOther: { label: "Specify destination country", limit: 100 },
  destinationCity: { label: "Destination city / delivery location", limit: 160 },
  transactionType: { label: "What is the intended transaction?", limit: 100 },
} as const
export type TradeField = keyof typeof tradeFields
export const tradeFieldKeys = Object.keys(tradeFields) as TradeField[]
export const supplierFields = ["purity", "goldLocation", "seller", "ownership", "price"] as const
export const buyerFields = ["purityRequirement", "capacity"] as const
export const originPlaceholder = "Select country where the gold was mined or sourced."
export const destinationPlaceholder = "Select the intended destination country."
export const validWeight = (value: string) => /^\d+(\.\d+)?$/.test(value) && value.length <= 20 && Number(value) > 0

export function validOrigins(values: string[], documented: boolean) {
  return values.every((value) => (origins as readonly string[]).includes(value))
    && new Set(values).size === values.length
    && (values.length <= 1 || (documented && !values.includes("Origin not yet established")))
}

export function storedServiceTitle(service: Service, revised: boolean) {
  if (!revised && service === "BUY") return "Gold Buying (legacy: client buying from AUREX)"
  if (!revised && service === "SEL") return "Gold Selling (legacy: client selling to AUREX)"
  return services[service].title
}
export const statuses = ["New", "In review", "Awaiting client", "Closed"] as const
export const materials = ["Gold doré", "Gold bullion", "Gold dust or grains", "Other material", "Not yet known"] as const
export const units = ["g", "kg", "oz t"] as const
export const maxFiles = 3
export const maxFileBytes = 2 * 1024 * 1024
export const fileTypes = ["application/pdf", "image/jpeg", "image/png"]
