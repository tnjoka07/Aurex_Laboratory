import type { divisions, guides } from "./data/corporate";
import type { legalPolicies } from "./data/legal";

export type Route =
  | "home"
  | "about"
  | "services"
  | "quality"
  | "certificates"
  | "international"
  | "news"
  | "contact"
  | "request-a-service"
  | "enquiry-admin"
  | "compliance"
  | "responsible"
  | typeof divisions[number]["route"]
  | keyof typeof guides
  | keyof typeof legalPolicies;
