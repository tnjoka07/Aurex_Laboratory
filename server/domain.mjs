export const services = {
  BUY: { title: "Gold Buying", options: ["Producer", "Licensed dealer", "Other supplier"] },
  SEL: { title: "Gold Selling", options: ["Trial purchase", "One-off purchase", "Recurring purchases"] },
  VER: { title: "Gold Verification & Assay", options: ["Weight verification", "XRF screening coordination", "Fire assay coordination", "Not sure yet"] },
  SRC: { title: "Gold Sourcing", options: ["One-off procurement", "Recurring supply", "Supplier introduction"] },
  TRD: { title: "Gold Trading", options: ["One-off transaction", "Ongoing supply arrangement", "General trading enquiry"] },
  EXP: { title: "Export Facilitation", options: [] },
  DOC: { title: "Trade Documentation & Compliance", options: ["Transaction documentation", "Counterparty due diligence", "Regulatory documentation", "Other"] },
  LIC: { title: "Licence & Corporate Document Requests", options: ["Mineral Dealer’s Permit", "Certificate of Incorporation", "Company profile", "Other corporate document"] },
  GEN: { title: "General Business Enquiry", options: ["Partnership", "Institutional enquiry", "Other business enquiry"] },
};
const serviceCodes = new Set(Object.keys(services));

export class EnquiryValidationError extends Error {
  constructor(message) {
    super(message);
    this.name = "EnquiryValidationError";
  }
}

export function makeReference(year, serviceCode, sequence) {
  if (!Number.isInteger(year) || year < 2000 || year > 9999
      || !serviceCodes.has(serviceCode) || !Number.isSafeInteger(sequence) || sequence < 1) {
    throw new Error("Cannot create an enquiry reference from invalid values.");
  }
  return `AUR-${year}-${serviceCode}-${String(sequence).padStart(6, "0")}`;
}

export function isRequestKey(value) {
  return typeof value === "string" && /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value);
}

const textFields = [
  "serviceField", "material", "weight", "unit", "context", "company", "role",
  "phone", "country", "purity", "purityRequirement", "goldLocation", "seller",
  "ownership", "price", "capacity", "originRegion", "sourceType", "originEvidence",
  "supplierVerification", "destination", "destinationOther", "destinationCity",
  "transactionType",
];
const origins = new Set([
  "Kenya", "Ghana", "Tanzania", "Uganda", "South Africa", "Zimbabwe", "Zambia", "DRC",
  "Sudan", "South Sudan", "Mali", "Burkina Faso", "Guinea", "Côte d’Ivoire", "Senegal",
  "Liberia", "Sierra Leone", "Mauritania", "Niger", "Nigeria", "Ethiopia", "Eritrea",
  "Central African Republic", "Cameroon", "Gabon", "Republic of the Congo", "Namibia",
  "Botswana", "Mozambique", "Madagascar", "Other African country", "Outside Africa",
  "Origin not yet established",
]);
const supplierFields = ["purity", "goldLocation", "seller", "ownership", "price"];
const buyerFields = ["purityRequirement", "capacity"];
const materials = new Set(["Gold doré", "Gold bullion", "Gold dust or grains", "Other material", "Not yet known"]);
const units = new Set(["g", "kg", "oz t"]);
const sourceTypes = new Set(["Licensed large-scale mine", "Licensed artisanal or small-scale producer", "Registered gold dealer", "Other"]);
const evidenceTypes = new Set(["Mining licence", "Dealer documentation", "Export documentation", "Other supporting evidence", "Not yet available"]);
const verificationOptions = new Set(["Verified", "Pending verification", "Not yet verified"]);
const transactionTypes = new Set(["Domestic sale within Kenya", "International sale", "Export to an overseas buyer", "Buyer has not yet been identified", "Enquiry only"]);

function text(value, field, max = 500) {
  if (typeof value !== "string") throw new EnquiryValidationError(`Invalid ${field}.`);
  const clean = value.trim();
  if (clean.length > max || /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/.test(clean)) {
    throw new EnquiryValidationError(`${field} is too long or contains invalid characters.`);
  }
  return clean;
}

export function parseEnquiry(body) {
  const serviceCode = text(body.service, "service", 3);
  const service = services[serviceCode];
  if (!service) throw new EnquiryValidationError("Choose a valid service.");

  const name = text(body.name, "name", 160);
  const email = text(body.email, "email", 254).toLowerCase();
  const country = text(body.country, "country", 100);
  if (!name || !country || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new EnquiryValidationError("Enter your name, a valid email address, and country.");
  }
  if (body.consent !== "yes") throw new EnquiryValidationError("Consent is required to submit this enquiry.");
  if (text(body.website ?? "", "website", 200) !== "") throw new EnquiryValidationError("Submission rejected.");

  const details = {};
  for (const field of textFields) {
    if (body[field] !== undefined) details[field] = text(body[field], field, field === "context" ? 1500 : 500);
  }

  if (service.options.length && !service.options.includes(details.serviceField)) {
    throw new EnquiryValidationError("Choose an option for the selected service.");
  }
  const gold = serviceCode !== "LIC" && serviceCode !== "GEN";
  if (gold && serviceCode !== "DOC" && !details.material) throw new EnquiryValidationError("Select the material type.");
  if (details.material && !materials.has(details.material)) throw new EnquiryValidationError("Choose a valid material type.");
  if (details.weight && (!/^\d+(\.\d+)?$/.test(details.weight) || Number(details.weight) <= 0)) {
    throw new EnquiryValidationError("Enter a positive estimated weight.");
  }
  if (details.unit && !units.has(details.unit)) throw new EnquiryValidationError("Choose a valid weight unit.");
  if (details.sourceType && !sourceTypes.has(details.sourceType)) throw new EnquiryValidationError("Choose a valid source type.");
  if (details.originEvidence && !evidenceTypes.has(details.originEvidence)) throw new EnquiryValidationError("Choose a valid origin-document type.");
  if (details.supplierVerification && !verificationOptions.has(details.supplierVerification)) {
    throw new EnquiryValidationError("Choose a valid supplier-verification status.");
  }
  if (details.transactionType && !transactionTypes.has(details.transactionType)) {
    throw new EnquiryValidationError("Choose a valid transaction type.");
  }
  if (["BUY", "SEL"].includes(serviceCode)) {
    const required = serviceCode === "BUY" ? supplierFields : buyerFields;
    if (required.some((field) => !details[field])) throw new EnquiryValidationError("Complete the required transaction details.");
    if (!details.weight || !/^\d+(\.\d+)?$/.test(details.weight) || Number(details.weight) <= 0) {
      throw new EnquiryValidationError("Enter a positive estimated weight.");
    }
  }
  if (serviceCode === "EXP" && !details.destination) throw new EnquiryValidationError("Choose the export destination.");
  if (details.destination && details.destination !== "OTHER" && !/^[A-Z]{2}$/.test(details.destination)) {
    throw new EnquiryValidationError("Choose a valid destination.");
  }
  if (details.destination === "OTHER" && !details.destinationOther) throw new EnquiryValidationError("Specify the destination country.");
  if (!gold && !details.context) throw new EnquiryValidationError("Describe your enquiry.");

  const countryValues = body.originCountries === undefined
    ? []
    : Array.isArray(body.originCountries) ? body.originCountries : [body.originCountries];
  if (countryValues.length > 32) throw new EnquiryValidationError("Too many countries of origin.");
  const originCountries = countryValues.map((value) => text(value, "origin country", 100));
  if (originCountries.some((value) => !origins.has(value)) || new Set(originCountries).size !== originCountries.length) {
    throw new EnquiryValidationError("Choose distinct, valid countries of gold origin.");
  }
  if (originCountries.length > 1 && (body.documentedSources !== "yes" || originCountries.includes("Origin not yet established"))) {
    throw new EnquiryValidationError("Multiple countries of origin must be documented.");
  }
  if (originCountries.length) details.originCountries = originCountries;

  details.consent = true;
  return {
    serviceCode,
    serviceTitle: service.title,
    name,
    email,
    company: text(body.company ?? "", "company", 160),
    role: text(body.role ?? "", "role", 100),
    phone: text(body.phone ?? "", "phone", 50),
    country,
    details,
  };
}

export function cleanOriginalName(value) {
  const name = String(value).replace(/[\/\\]/g, "_").replace(/[\u0000-\u001F\u007F]/g, "").trim();
  return name.slice(-180) || "attachment";
}

export function csvCell(value) {
  let content = String(value ?? "");
  if (/^[\s]*[=+\-@]/.test(content)) content = `'${content}`;
  return `"${content.replace(/"/g, '""')}"`;
}
