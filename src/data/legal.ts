export type PolicyBlock = {
  heading: string;
  paragraphs?: readonly string[];
  bullets?: readonly string[];
  subsections?: readonly PolicyBlock[];
};

export const policyRevisionDate = "17 December 2026";

export const legalPolicies = {
  privacy: {
    eyebrow: "Website policies",
    title: "Privacy Policy",
    intro: "This Privacy Policy explains how AUREX Laboratories Limited (“AUREX”, “we”, “us” or “our”) handles personal information about website visitors, prospective and existing customers, suppliers, business contacts, service providers and people who contact us or appear in business communications. Read it with our Cookie Policy and Terms of Use & Code of Conduct. A transaction or service may also have a separate notice or agreement.",
    sections: [
      {
        heading: "1. WHO WE ARE",
        paragraphs: [
          "AUREX Laboratories Limited is a Kenya-based precious-metals company. For personal information whose purposes and means we determine through this website and our enquiries, AUREX acts as the data controller under the Kenya Data Protection Act, 2019 (“Data Protection Act”) and the Data Protection (General) Regulations, 2021 (“General Regulations”).",
          "Postal address: P.O. Box 1487-00618, Nairobi, Kenya. Operating location: Lolgorian Town, along Kilgoris–Lolgorian Road, Narok County, Kenya. The operating location is not a walk-in office; arrange any visit in writing first. Website: https://www.aurexlaboratories.com. Email: info@aurexlaboratories.com. Landline: 020 2080002. WhatsApp enquiries: +254 732 954 845."
        ]
      },
      {
        heading: "2. PERSONAL INFORMATION WE COLLECT",
        subsections: [
          {
            heading: "2.1 Information you provide to us",
            paragraphs: ["When you make an enquiry, request a document, contact us by email or WhatsApp, or discuss a possible transaction, you may provide information such as:"],
            bullets: [
              "Your name, work contact details, organisation, job role and preferred contact method.",
              "The service or document you ask about, your message, project details, material description and proposed transaction information.",
              "Information you choose to include in business correspondence or supporting records.",
              "A certificate or report reference if you ask us to check a record."
            ]
          },
          {
            heading: "2.2 Information collected automatically",
            paragraphs: [
              "When your browser requests a page, the website host and security services may process technical request information such as IP address, date and time, requested page, browser and device characteristics, referring page, and error or security events. The specific server logs and retention periods depend on the hosting provider.",
              "The website loads typeface files from Google Fonts. A browser request to that service can disclose technical request information, including IP address and browser details, to Google. This is a font-delivery request, not an AUREX analytics or advertising tracker; it currently occurs when pages using those fonts load."
            ]
          },
          {
            heading: "2.3 Information from other sources",
            paragraphs: [
              "Where relevant to an enquiry or proposed transaction, we may receive business contact, licence, origin, transaction or verification information from your organisation, a counterparty, a laboratory, an authorised service provider, a government authority or a source lawfully available to us. We use only information relevant to the stated business purpose and applicable checks."
            ]
          },
          {
            heading: "2.4 Information we ask you not to send",
            paragraphs: [
              "Do not include account passwords, payment-card information, online banking credentials, identity documents or other sensitive due-diligence records in an initial website enquiry or an unsecured message. Ask us for a confirmed, appropriate channel if such information is genuinely needed. We do not request children’s information for this website."
            ]
          }
        ]
      },
      {
        heading: "3. HOW WE USE PERSONAL INFORMATION",
        paragraphs: ["We use personal information only for a clear, relevant purpose and only to the extent reasonably necessary. Depending on the interaction, this may include:"],
        bullets: [
          "Responding to questions, service requests, document requests and complaints.",
          "Assessing a proposed business relationship, transaction scope, counterparties and supporting records.",
          "Communicating agreed next steps and maintaining accurate business correspondence and transaction records.",
          "Checking a certificate reference when you ask us to do so and a lookup service is available.",
          "Operating, maintaining and securing the website; detecting misuse; and resolving technical incidents.",
          "Meeting applicable legal, regulatory, accounting and recordkeeping obligations, and establishing or defending legal claims."
        ],
        subsections: [
          {
            heading: "3.1 Purpose limitation",
            paragraphs: ["We do not use enquiry information for unrelated advertising or sell personal information. If a new purpose is not compatible with the original purpose, we will explain it and obtain consent or identify another lawful basis where required."]
          }
        ]
      },
      {
        heading: "4. LEGAL BASIS FOR PROCESSING",
        paragraphs: ["The Data Protection Act requires a lawful basis for processing. Depending on the context, AUREX may rely on:"],
        bullets: [
          "Consent: for a specific optional use where consent is the appropriate basis. In line with the Data Protection Act and the General Regulations, consent must be freely given, specific, informed and unambiguous, and you can withdraw it where processing relies on it.",
          "Steps you request before a contract, or performance of a contract: for handling an enquiry, preparing agreed next steps or providing an agreed service.",
          "Legal obligation: for records or disclosures required by Kenyan law, a court or a competent authority.",
          "Legitimate interests: for proportionate business administration, responding to professional contacts, website security and protection against misuse, where those interests are not overridden by your rights and freedoms."
        ],
        subsections: [
          {
            heading: "4.1 Consent and choice",
            paragraphs: ["Where we ask for consent, refusing or withdrawing it will not affect processing that has another lawful basis. We will not treat silence or a pre-selected optional choice as consent. Cookie choices are explained separately in the Cookie Policy."]
          }
        ]
      },
      {
        heading: "5. BUSINESS ENQUIRIES, COUNTERPARTIES AND SERVICE ENGAGEMENTS",
        paragraphs: [
          "Our website is for business information and enquiries. It does not provide member accounts, public programme registration or newsletter subscriptions. We may use contact and organisation details to assess an enquiry, confirm the relevant service scope, coordinate with an authorised counterparty or provider, and keep records of communications.",
          "The information needed depends on the proposed activity. A local gold dealing enquiry, an independent assay request and an export-related enquiry involve different parties and approvals. We do not treat a website enquiry as acceptance of a transaction or as authority to disclose unrelated personal information."
        ]
      },
      {
        heading: "6. MEDIA, PHOTOGRAPHY AND PUBLICATIONS",
        paragraphs: [
          "The website’s industry photographs are illustrative and are not represented as AUREX staff, facilities, stock or partners. If AUREX later takes or publishes an identifiable photograph, video, testimonial or event image, we will provide an appropriate notice and obtain consent or rely on another lawful basis where permitted. We will explain how to raise an objection or request removal; withdrawal does not make earlier lawful use unlawful."
        ]
      },
      {
        heading: "7. CHILDREN AND YOUNG PEOPLE",
        paragraphs: [
          "The website and AUREX’s business enquiry services are intended for adults and are not directed to children under 18. Do not submit a child’s personal information. If a business matter exceptionally requires a child’s information, AUREX will assess the applicable legal requirements, including parent or guardian authorisation and safeguards, before processing. Contact us if you believe a child’s information has been sent to us."
        ]
      },
      {
        heading: "8. SHARING AND DATA PROCESSORS",
        paragraphs: ["AUREX does not sell personal information. We share it only where needed for the purposes described in this Policy, under appropriate confidentiality and security arrangements, or where the law requires it. Depending on your interaction, recipients may include:"],
        bullets: [
          "Website hosting and deployment providers, including GitHub Pages, which may process web requests and security logs.",
          "Google Fonts, which supplies font files when a page loads, as described in section 2.2.",
          "Your chosen email or messaging provider when you send an enquiry. The website’s standard enquiry form prepares an email draft; it does not transmit the form contents until you choose to send it.",
          "A configured enquiry-submission endpoint or certificate-lookup provider, if enabled for the relevant feature. In that case, the information you submit is sent to that service to complete your request.",
          "A laboratory, authorised exporter, logistics provider or other counterparty only where needed for a requested or agreed business activity.",
          "Professional advisers, regulators, courts or public authorities where necessary for advice, compliance, legal claims or safety."
        ],
        subsections: [
          {
            heading: "8.1 WhatsApp and other external channels",
            paragraphs: ["The WhatsApp button is an external link, not an embedded chat widget. If you choose to open it and send a message, WhatsApp/Meta will process your account, device and message information under its own terms and privacy notice. AUREX does not control that separate processing."]
          }
        ]
      },
      {
        heading: "9. INTERNATIONAL DATA TRANSFERS",
        paragraphs: [
          "Some website, font, email or communications providers may process information outside Kenya. Before AUREX transfers personal information to another country, we will apply the transfer conditions and safeguards required by the Data Protection Act and General Regulations, taking account of the nature of the information, destination and risks. Depending on the circumstances and applicable law, this may require an adequate level of protection, appropriate safeguards or another permitted basis. You may contact us for information about a transfer relevant to your request.",
          "When you independently use an external service such as WhatsApp, that provider’s own international processing is governed by its terms and privacy information."
        ]
      },
      {
        heading: "10. COOKIES AND WEBSITE TECHNOLOGIES",
        paragraphs: [
          "AUREX’s website currently uses browser local storage to remember your cookie preference; it does not deliberately set an analytics or advertising cookie. Analytics and marketing trackers are not currently installed. Google Fonts requests are described in section 2.2 and are not controlled by the cookie preference switches. Read the Cookie Policy for the current inventory, preference choices and browser controls."
        ]
      },
      {
        heading: "11. DATA SECURITY AND INCIDENTS",
        paragraphs: [
          "We use reasonable organisational and technical safeguards appropriate to the information and risks, including limiting access to people who need the information, using trusted service providers and protecting business records. No website, email or internet transmission can be guaranteed completely secure.",
          "If a personal data breach occurs, AUREX will assess it and notify the Office of the Data Protection Commissioner and affected individuals within the applicable statutory timelines where notification is required. Please tell us promptly if you believe information sent to AUREX has been exposed or misdirected."
        ]
      },
      {
        heading: "12. DATA RETENTION",
        paragraphs: [
          "We keep personal information only for as long as needed for its stated purpose, to maintain relevant business records, meet legal or regulatory requirements, resolve disputes, or establish and defend legal claims. Retention depends on the record type, relationship and applicable requirements; we do not apply one unsupported period to every record. When information is no longer needed, we securely delete it or de-identify it where reasonably practicable, subject to lawful backups and retention duties."
        ]
      },
      {
        heading: "13. YOUR DATA PROTECTION RIGHTS",
        paragraphs: ["Subject to the Data Protection Act, the General Regulations and any lawful exceptions, you may ask us to:"],
        bullets: [
          "Be informed about how your personal information is used and access information we hold about you.",
          "Correct or update inaccurate or incomplete personal information.",
          "Delete personal information where the law permits deletion.",
          "Object to processing, or request restriction where available under applicable law.",
          "Receive personal information in a portable form where the statutory conditions apply.",
          "Withdraw consent for processing based on consent, without affecting prior lawful processing.",
          "Receive information about a decision made solely by automated processing where the law gives you that right. AUREX does not currently use this website to make solely automated decisions with legal or similarly significant effects."
        ],
        subsections: [
          {
            heading: "13.1 Making a request",
            paragraphs: ["Email info@aurexlaboratories.com with the subject line “Privacy request”. Describe the right you wish to exercise and the relevant interaction. Do not attach identity documents or sensitive records to your first message. We may ask for proportionate information to verify your identity and locate the relevant records, and will respond within the period required by law."]
          }
        ]
      },
      {
        heading: "14. COMPLAINTS AND THE ODPC",
        paragraphs: [
          "Contact us first if you have a question or concern so we can review it. You also have the right to lodge a complaint with the Office of the Data Protection Commissioner (ODPC) in Kenya. ODPC information is available at https://www.odpc.go.ke. Making a request to AUREX does not prevent you from contacting the ODPC."
        ]
      },
      {
        heading: "15. THIRD-PARTY WEBSITES",
        paragraphs: [
          "Links to WhatsApp, email providers, social networks, hosting resources or other websites take you to services AUREX does not control. Their privacy notices and terms apply to their processing. Review those notices before sharing information. This website does not embed a third-party analytics or advertising widget."
        ]
      },
      {
        heading: "16. CHANGES TO THIS POLICY",
        paragraphs: [
          "We may revise this Policy when our website, services, providers or legal requirements change. The effective date and last-updated date appear above. We will take reasonable steps to highlight a material change where appropriate. A new version applies from its stated effective date."
        ]
      },
      {
        heading: "17. CONTACT US",
        paragraphs: [
          "For privacy questions or data protection requests, email info@aurexlaboratories.com with the subject line “Privacy request”. You may also write to AUREX Laboratories Limited, P.O. Box 1487-00618, Nairobi, Kenya. For WhatsApp enquiries, use +254 732 954 845. Please do not send sensitive documents until we confirm an appropriate channel."
        ]
      }
    ]
  },
  cookies: {
    eyebrow: "Website policies",
    title: "Cookie Policy",
    intro: "This Cookie Policy explains how AUREX Laboratories Limited (“AUREX”, “we”, “us” or “our”) uses cookies and similar browser technologies on https://www.aurexlaboratories.com. Read it with our Privacy Policy and Terms of Use & Code of Conduct. Optional analytics and marketing trackers are not currently installed on this website.",
    sections: [
      {
        heading: "1. WHAT COOKIES AND SIMILAR TECHNOLOGIES ARE",
        paragraphs: [
          "A cookie is a small file stored by a website in your browser. Similar technologies include browser local storage, pixels, tags and scripts. They can support site functions, remember a choice, measure usage or personalise advertising. This Policy covers technologies used by AUREX’s current website configuration; a third-party service you choose to open has its own controls and notices."
        ]
      },
      {
        heading: "2. HOW THIS WEBSITE USES STORAGE",
        paragraphs: [
          "AUREX’s site code does not currently set first-party cookies. It uses the browser’s local storage key “aurex-cookie-preference” to remember your cookie choices so the banner does not reappear after you save a choice. This storage is necessary to operate the preference control and is not used to identify you across websites.",
          "The site currently loads font assets from Google Fonts when a page is viewed. This is an external resource request, not a cookie set by AUREX; it can disclose technical request information to Google. The current cookie preference switches do not block this font request. No analytics, advertising pixels or marketing tags are currently configured."
        ]
      },
      {
        heading: "3. COOKIE AND TECHNOLOGY INVENTORY",
        paragraphs: [
          "The inventory below describes the technologies identified in the current website code. It is not a list of cookies set by your email provider, browser, hosting infrastructure or a third-party service after you leave this website."
        ]
      },
      {
        heading: "4. YOUR CHOICES",
        paragraphs: [
          "On your first visit, the consent notice offers Accept all, Reject all and Manage preferences with equal prominence. Accept all opts in to the optional categories shown in the preferences panel; Reject all keeps only necessary storage; Manage preferences lets you choose functional, analytics and marketing categories separately. Necessary storage remains on because it remembers your choice.",
          "There are no optional analytics or marketing trackers currently installed. Choosing an optional category therefore does not activate a tracker that is not configured. If optional technologies are introduced, they must remain blocked until you actively opt in to the relevant category."
        ]
      },
      {
        heading: "5. REOPENING OR WITHDRAWING YOUR CHOICE",
        paragraphs: [
          "Use “Cookie settings” in the website footer at any time to reopen the preferences panel, change optional switches and save again. Your selection is kept in this browser’s local storage until you change it or clear the site’s browser data. Clearing that storage may cause the notice to appear again. A choice applies only to the browser and device where it was made."
        ]
      },
      {
        heading: "6. BROWSER CONTROLS",
        paragraphs: [
          "Most browsers let you block or clear cookies and local storage through privacy or site settings. Blocking local storage may prevent the website from remembering your choice, so the preference notice may return. Browser controls do not prevent an external provider from receiving technical request information when your browser loads that provider’s resource."
        ]
      },
      {
        heading: "7. THIRD-PARTY LINKS AND SERVICES",
        paragraphs: [
          "The WhatsApp button is an external link, not an embedded tracking widget. If you choose to open WhatsApp, that service may use its own cookies and technologies under Meta/WhatsApp’s policies. Google Fonts receives a font request when a page loads. AUREX does not control third-party storage or processing and does not use either service for AUREX analytics or advertising."
        ]
      },
      {
        heading: "8. CHANGES TO THIS POLICY",
        paragraphs: [
          "We will update the inventory and this Policy if the technologies used by the site change. Check the effective and last-updated dates above. A material change to optional tracking will be accompanied by an updated choice before that tracking is enabled."
        ]
      },
      {
        heading: "9. CONTACT",
        paragraphs: [
          "For questions about cookies, email info@aurexlaboratories.com with the subject line “Cookie policy”. For requests about personal information, use the subject line “Privacy request” and see the Privacy Policy."
        ]
      }
    ]
  },
  terms: {
    eyebrow: "Website policies",
    title: "Terms of Use & Code of Conduct",
    intro: "These Terms of Use & Code of Conduct (“Terms”) apply to your access to and use of https://www.aurexlaboratories.com. They are published by AUREX Laboratories Limited (“AUREX”, “we”, “us” or “our”). By using the website, you agree to use it lawfully and consistently with these Terms. Our Privacy Policy and Cookie Policy explain how website information and browser preferences are handled.",
    sections: [
      {
        heading: "1. ABOUT THESE TERMS",
        paragraphs: [
          "These Terms govern use of the public website and its information, links and enquiry features. They do not replace a signed service agreement, purchase or sale contract, laboratory engagement, logistics arrangement or other transaction-specific terms. If a separate signed agreement applies to a service, that agreement governs the service to the extent of any conflict."
        ]
      },
      {
        heading: "2. WEBSITE INFORMATION IS GENERAL",
        paragraphs: [
          "Website content is provided for general business information. It is not legal, tax, investment, assay, customs or other professional advice; a government decision; an offer to buy or sell; a binding quotation; or a promise to accept material, provide a service or arrange a shipment. Obtain advice from an appropriately qualified professional or authority for your circumstances."
        ]
      },
      {
        heading: "3. LICENSING, VERIFICATION AND EXPORT",
        paragraphs: [
          "Any permit details shown on the website are a summary of supplied information, not live confirmation of current standing or complete conditions. Verify the full document, holder, activity, dates and conditions with the issuing authority before relying on it. The stated Mineral Dealer’s Permit activity is local buying and selling of gold; it does not itself establish laboratory accreditation or export authority.",
          "Test results belong to the issuing facility and apply to the identified sample and stated method and scope. Confirm report authenticity and accreditation directly with the issuer and relevant accreditation body. A website statement does not guarantee origin, purity, title, authenticity, availability or suitability of any material."
        ]
      },
      {
        heading: "4. ELIGIBILITY AND RESPONSIBLE USE",
        paragraphs: [
          "You must be legally capable of using this website and must not use it to breach applicable law, another person’s rights or these Terms. If you act for an organisation, you confirm that you are authorised to communicate on its behalf."
        ]
      },
      {
        heading: "5. CODE OF CONDUCT",
        subsections: [
          {
            heading: "5.1 Lawful and honest communications",
            paragraphs: ["Provide accurate information to the best of your knowledge. Do not impersonate another person, misrepresent authority, conceal a material conflict or submit forged, misleading or unlawfully obtained records."]
          },
          {
            heading: "5.2 Respectful and safe use",
            paragraphs: ["Do not threaten, harass, discriminate against or abuse AUREX staff, other users or counterparties. Do not submit unlawful, hateful, sexually explicit or otherwise harmful content."]
          },
          {
            heading: "5.3 No misuse of the website",
            bullets: [
              "Do not attempt unauthorised access, probe or disrupt the website, hosting services or connected systems.",
              "Do not upload malware, spam, automated bulk enquiries or content intended to impair service.",
              "Do not use the website to facilitate fraud, money laundering, sanctions evasion, unlawful mineral trade or other prohibited activity.",
              "Do not scrape, republish or exploit website material in a way that infringes rights or violates law."
            ]
          },
          {
            heading: "5.4 Sensitive information",
            paragraphs: ["Do not send passwords, banking credentials, payment-card details or identity documents through an initial enquiry. Follow written instructions and use a confirmed channel if due-diligence information is later required."]
          }
        ]
      },
      {
        heading: "6. ENQUIRIES AND SUBMISSIONS",
        paragraphs: [
          "Submitting an enquiry does not create a contract, agency, partnership, brokerage, fiduciary relationship or obligation to transact. AUREX may ask for clarification, decline an enquiry or require additional checks before discussing a service. Do not dispatch material or incur costs on the assumption that an enquiry has been accepted.",
          "The website’s standard enquiry form prepares an email draft in your email application; it is not sent until you choose to send it. If an online submission endpoint or certificate lookup is enabled, information entered into that feature will be transmitted to the connected provider to complete the requested action."
        ]
      },
      {
        heading: "7. PRIVACY AND COOKIES",
        paragraphs: [
          "The Privacy Policy describes personal information and data-protection requests. The Cookie Policy describes local storage, optional preference controls and the current technology inventory. By using the website, you acknowledge these notices; optional cookie consent is managed separately through the cookie controls and is not inferred from acceptance of these Terms."
        ]
      },
      {
        heading: "8. INTELLECTUAL PROPERTY",
        paragraphs: [
          "Unless stated otherwise, website text, design, logos, graphics and other materials are owned by or licensed to AUREX and are protected by applicable intellectual-property laws. You may view and print reasonable extracts for personal or internal business reference. Do not reproduce, adapt, distribute, commercially exploit or remove notices from protected materials without prior written permission, except where applicable law permits."
        ]
      },
      {
        heading: "9. THIRD-PARTY SERVICES AND LINKS",
        paragraphs: [
          "The website may link to services or information operated by third parties, including WhatsApp, hosting, font delivery, laboratories, regulators and logistics providers. A link is provided for convenience and does not mean AUREX endorses or controls the third party. Your use of that service is governed by its own terms, privacy notices and security practices."
        ]
      },
      {
        heading: "10. AVAILABILITY AND SECURITY",
        paragraphs: [
          "We aim to keep the website available and current but do not guarantee uninterrupted access, error-free content or compatibility with every device. We may update, suspend or remove a feature for maintenance, security, legal or operational reasons. You are responsible for using appropriate security protections on your device and network."
        ]
      },
      {
        heading: "11. NO WARRANTY",
        paragraphs: [
          "To the extent permitted by law, the website and its general information are provided without a guarantee that they are complete, current, uninterrupted or suitable for a particular purpose. Nothing in these Terms excludes a right or remedy that cannot lawfully be excluded."
        ]
      },
      {
        heading: "12. LIABILITY",
        paragraphs: [
          "To the extent permitted by Kenyan law, AUREX is not responsible for loss arising from reliance on general website information, third-party services, unauthorised access beyond reasonable control, or interruption of website access. Nothing in these Terms limits liability where the law does not allow that limitation, including applicable rights arising from fraud, wilful misconduct or non-excludable statutory protections."
        ]
      },
      {
        heading: "13. SUSPENSION OR RESTRICTION",
        paragraphs: [
          "We may restrict access or decline to respond to a submission where reasonably necessary to protect the website, users, AUREX, legal compliance or a third party. We will not use this clause to avoid obligations that cannot lawfully be avoided."
        ]
      },
      {
        heading: "14. GOVERNING LAW AND DISPUTES",
        paragraphs: [
          "These website Terms are governed by the laws of Kenya, subject to any mandatory protections that apply to you. If a concern arises, contact AUREX first so the parties can try to resolve it. This does not prevent either party from seeking relief from a competent Kenyan court or authority."
        ]
      },
      {
        heading: "15. CHANGES TO THESE TERMS",
        paragraphs: [
          "We may revise these Terms as the website or applicable requirements change. The effective and last-updated dates appear above. Continued use after a new version takes effect constitutes use under the revised Terms to the extent permitted by law."
        ]
      },
      {
        heading: "16. CONTACT US",
        paragraphs: [
          "For questions about these Terms or the Code of Conduct, email info@aurexlaboratories.com with the subject line “Website terms”. Postal correspondence: AUREX Laboratories Limited, P.O. Box 1487-00618, Nairobi, Kenya. WhatsApp enquiries: +254 732 954 845."
        ]
      }
    ]
  }
} as const satisfies Record<string, { eyebrow: string; title: string; intro: string; sections: readonly PolicyBlock[] }>;

export const cookieInventory = [
  {
    name: "aurex-cookie-preference (browser local storage)",
    provider: "AUREX website",
    purpose: "Remembers the visitor’s necessary, functional, analytics and marketing choices.",
    duration: "Until changed or cleared from browser storage.",
    choice: "Necessary; stores the consent choice."
  },
  {
    name: "Functional cookies or storage",
    provider: "None currently configured by AUREX",
    purpose: "No separate functional preference storage is currently enabled.",
    duration: "Not applicable.",
    choice: "Functional remains off unless a relevant feature is introduced and you opt in."
  },
  {
    name: "Analytics cookies or tags",
    provider: "None currently configured by AUREX",
    purpose: "No analytics measurement is currently activated.",
    duration: "Not applicable.",
    choice: "Not installed; analytics remains off."
  },
  {
    name: "Advertising or marketing cookies",
    provider: "None currently configured by AUREX",
    purpose: "No advertising audience or marketing measurement is currently activated.",
    duration: "Not applicable.",
    choice: "Not installed; marketing remains off."
  },
  {
    name: "Google Fonts resource request (not a cookie)",
    provider: "Google Fonts",
    purpose: "Delivers the site’s typefaces; a request can disclose technical request information to Google.",
    duration: "A request occurs when a page loads; browser/provider caching is controlled by Google and the browser.",
    choice: "Loaded on page view; not controlled by the cookie preference switches."
  },
  {
    name: "WhatsApp link (not an embedded cookie or widget)",
    provider: "WhatsApp/Meta, after visitor action",
    purpose: "Opens an external conversation only when the visitor chooses the WhatsApp link.",
    duration: "No AUREX-site storage; external service rules apply after navigation.",
    choice: "No request to the chat service is intended before the visitor activates the link."
  }
] as const;