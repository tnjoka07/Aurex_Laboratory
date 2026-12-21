import test from "node:test";
import assert from "node:assert/strict";
import { csvCell, EnquiryValidationError, isRequestKey, makeReference, parseEnquiry } from "../server/domain.mjs";

test("enquiry references keep the service code and padded yearly sequence", () => {
  assert.equal(makeReference(2026, "VER", 1), "AUR-2026-VER-000001");
  assert.equal(makeReference(2026, "BUY", 1234567), "AUR-2026-BUY-1234567");
});

test("reference creation rejects unsupported values", () => {
  assert.throws(() => makeReference(2026, "BAD", 1));
  assert.throws(() => makeReference(2026, "VER", 0));
});

test("request idempotency accepts browser UUIDs only", () => {
  assert.equal(isRequestKey("f7c68b81-6d3e-4e56-9a7f-f128bd4abc02"), true);
  assert.equal(isRequestKey("not-a-uuid"), false);
});

test("general enquiries are normalized and retain user consent", () => {
  const enquiry = parseEnquiry({
    service: "GEN",
    serviceField: "Partnership",
    context: "  Potential supply-chain partnership  ",
    name: "  Njeri Example ",
    email: "Njeri@Example.KE ",
    company: "",
    role: "",
    phone: "",
    country: "Kenya",
    consent: "yes",
    website: "",
  });
  assert.equal(enquiry.email, "njeri@example.ke");
  assert.equal(enquiry.name, "Njeri Example");
  assert.equal(enquiry.details.context, "Potential supply-chain partnership");
  assert.equal(enquiry.details.consent, true);
});

test("enquiry validation rejects missing consent, invalid service, and duplicate origin countries", () => {
  const common = {
    service: "GEN", serviceField: "Partnership", context: "Discuss a partnership",
    name: "Client", email: "client@example.ke", country: "Kenya", website: "",
  };
  assert.throws(() => parseEnquiry({ ...common, consent: "no" }), /Consent/);
  assert.throws(
    () => parseEnquiry({ ...common, service: "BAD", consent: "yes" }),
    EnquiryValidationError,
  );
  assert.throws(() => parseEnquiry({
    ...common, service: "VER", serviceField: "Weight verification", consent: "yes",
    material: "Gold doré", originCountries: ["Kenya", "Kenya"], documentedSources: "yes",
  }), /distinct/);
});

test("CSV output neutralizes spreadsheet formulas", () => {
  assert.equal(csvCell("=HYPERLINK(\"https://example.test\")"), "\"'=HYPERLINK(\"\"https://example.test\"\")\"");
  assert.equal(csvCell("ordinary, value"), "\"ordinary, value\"");
});
