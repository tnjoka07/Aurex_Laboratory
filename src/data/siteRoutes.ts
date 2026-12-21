export const siteRoutes = [
  {
    id: "home",
    path: "/",
    title: "AUREX Laboratories | Precious Metals Trade in Kenya",
    description:
      "AUREX Laboratories Limited supports documented precious-metals trade, gold verification coordination, responsible sourcing, and compliance-led transaction planning in Kenya.",
  },
  {
    id: "about",
    path: "/about/",
    title: "About AUREX Laboratories | Kenya Precious Metals",
    description:
      "Learn about AUREX Laboratories Limited, its work in precious-metals trade, verification coordination, responsible sourcing, and compliance in Kenya.",
  },
  {
    id: "services",
    path: "/services/",
    title: "Services | AUREX Laboratories",
    description:
      "Explore AUREX services for precious-metals trading, verification and assay coordination, export facilitation, sourcing, and trade documentation.",
  },
  {
    id: "compliance",
    path: "/compliance/",
    title: "Regulatory Compliance, Licensing & Due Diligence | AUREX Laboratories",
    description:
      "Review AUREX Laboratories' licensing information, regulatory scope, and compliance approach for precious-metals business in Kenya.",
  },
  {
    id: "request-a-service",
    path: "/request-a-service/",
    title: "Request a Service | AUREX Laboratories",
    description: "Submit a service enquiry for local gold trading, sourcing, independent assay coordination or export facilitation.",
  },
  {
    id: "enquiry-admin",
    path: "/enquiry-admin/",
    title: "Enquiry Management | AUREX Laboratories",
    description: "Authorised staff workspace for AUREX Laboratories.",
  },
  {
    id: "quality",
    path: "/quality/",
    title: "Quality & Verification | AUREX Laboratories",
    description:
      "Learn how AUREX approaches traceability, controlled methods, competent personnel, and review of precious-metals verification records.",
  },
  {
    id: "certificates",
    path: "/certificates/",
    title: "Certificate Verification | AUREX Laboratories",
    description:
      "Find guidance on checking certificate references and reviewing the scope and source of precious-metals reports.",
  },
  {
    id: "international",
    path: "/international/",
    title: "International Trade Support | AUREX Laboratories",
    description:
      "Learn about documentation and coordination for international precious-metals trade, including the need to confirm approvals and authorised parties.",
  },
  {
    id: "news",
    path: "/news/",
    title: "News & Insights | AUREX Laboratories",
    description:
      "Read AUREX Laboratories' updates and practical insights on precious-metals trade, verification, responsible sourcing, and compliance.",
  },
  {
    id: "contact",
    path: "/contact/",
    title: "Contact AUREX Laboratories",
    description:
      "Contact AUREX Laboratories in Kenya about precious-metals services, documentation, verification coordination, and business enquiries.",
  },
  {
    id: "responsible",
    path: "/responsible/",
    title: "Responsible Sourcing | AUREX Laboratories",
    description:
      "Learn about AUREX's approach to supplier due diligence, origin records, traceability, and responsible precious-metals sourcing.",
  },
  {
    id: "trading",
    path: "/trading/",
    title: "Precious Metals Trading | AUREX Laboratories",
    description:
      "Explore AUREX's documented precious-metals trading process, including counterparty checks, agreed terms, and transaction records.",
  },
  {
    id: "verification",
    path: "/verification/",
    title: "Gold Verification & Assay Coordination | AUREX",
    description:
      "Learn about weight checks, screening, independent assay coordination, and the careful interpretation of gold verification reports.",
  },
  {
    id: "sourcing",
    path: "/sourcing/",
    title: "Mineral Sourcing & Supply Chain | AUREX",
    description:
      "Explore supplier introductions, origin documentation, custody records, and supply-chain coordination by AUREX Laboratories.",
  },
  {
    id: "documentation",
    path: "/documentation/",
    title: "Trade Documentation & Compliance | AUREX",
    description:
      "Learn about commercial records, transaction registers, verification documents, and compliance support for precious-metals trade.",
  },
  {
    id: "suppliers",
    path: "/suppliers/",
    title: "Supplier Enquiries | AUREX Laboratories",
    description:
      "Guidance for suppliers contacting AUREX about material, origin records, licensing information, and secure due-diligence next steps.",
  },
  {
    id: "buyers",
    path: "/buyers/",
    title: "Buyer Enquiries | AUREX Laboratories",
    description:
      "Guidance for buyers on defining requirements, reviewing evidence for a lot, and confirming transaction and export responsibilities.",
  },
  {
    id: "privacy",
    path: "/privacy/",
    title: "Privacy Policy | AUREX Laboratories",
    description:
      "Read the AUREX Laboratories Privacy Policy explaining how personal information is handled under Kenya's data protection framework.",
  },
  {
    id: "cookies",
    path: "/cookies/",
    title: "Cookie Policy | AUREX Laboratories",
    description:
      "Read the AUREX Laboratories Cookie Policy and learn how to manage optional cookies and website technologies.",
  },
  {
    id: "terms",
    path: "/terms/",
    title: "Terms of Use & Code of Conduct | AUREX",
    description:
      "Review the terms for using the AUREX Laboratories website and its code of conduct for enquiries and business interactions.",
  },
] as const;

export type SiteRouteId = (typeof siteRoutes)[number]["id"];
