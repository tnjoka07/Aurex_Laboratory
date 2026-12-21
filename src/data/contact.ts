import { email } from "./corporate";

export const assayEmail = "assay@aurexlaboratories.com";
export const certificateEmail = "certificates@aurexlaboratories.com";
export const landlineNumber = "020 2080002";
export const landlineTel = "+254202080002";
export const contactChannels = [
  ["General enquiries", email],
  ["Assay enquiries", assayEmail],
  ["Certificate verification", certificateEmail],
] as const;

export const whatsappNumber = String(import.meta.env.VITE_WHATSAPP_NUMBER ?? "254732954845").replace(/[\s+()-]/g, "");

export const whatsappUrl = /^[1-9]\d{7,14}$/.test(whatsappNumber)
  ? `https://wa.me/${whatsappNumber}?text=${encodeURIComponent("Hello AUREX, I would like to discuss a precious-metals service enquiry.")}`
  : "";
