import type { LegalContent } from "./types";

/**
 * English legal pages. The privacy, terms, accessibility and field texts come word for word from the
 * owner's legal package (copy/en/*.json, received 2026-12-24). The ids (P01, T01, A01…) are internal anchors and
 * are never shown. The storage table, pending notes and "See" label below the package text were written for the site.
 */
const legal: LegalContent = {
  "privacy": {
    "title": "Privacy notice",
    "groups": [
      {
        "title": "Who handles your information?",
        "items": [
          {
            "id": "P01",
            "heading": "What this notice covers",
            "text": "This notice covers visits to Nexolary, the interactive demos and enquiries about our services, including by phone, email and WhatsApp. The operator named at the top of this page is the data controller. It decides how and why the site processes personal information."
          },
          {
            "id": "P02",
            "heading": "When you make an enquiry",
            "text": "The form asks for your name, country or market, service, reply channel and the phone number or email address for that channel. You can ask for help choosing a service. Your company, workflow description and current tools are optional. We also receive the reply language, time preference and time zone shown when you submit."
          },
          {
            "id": "P03",
            "heading": "Do you have to provide anything?",
            "text": "There is no legal duty to provide enquiry details. You choose whether to share them. Without required fields the form cannot be sent, and without valid contact details we may be unable to reply. You can browse or contact us directly. Leaving optional fields blank does not prevent submission."
          },
          {
            "id": "P04",
            "heading": "If a client uses a system we built",
            "text": "If you entered information in a shop, app or system that we built and another organisation operates, start with that organisation’s notice. Where we act only on its instructions, we assist it with requests under our agreement and the law. Contact us if you are unsure who to approach."
          }
        ]
      },
      {
        "title": "How we use information",
        "items": [
          {
            "id": "P05",
            "heading": "Replies and proposals",
            "text": "We use your enquiry and follow-up correspondence to understand the work, reply through your chosen channel, clarify requirements and prepare a proposal on request. A person on our team reviews the enquiry. If we agree on a project, only details needed for delivery and follow-up go into the project file."
          },
          {
            "id": "P06",
            "heading": "Protecting the site and form",
            "text": "Serving pages involves processing a network address and technical request details. To limit repeated submissions, a one-way code may be derived from the network address to compare attempts. This can link repeated attempts. Hosting and security logs are separate from visit counting and may include IP addresses, times, paths and response status."
          },
          {
            "id": "P07",
            "heading": "Grounds for processing",
            "text": "We rely on your voluntary consent to handle an enquiry where consent is required, and on performance of an agreement or steps you request before a contract where the law permits. We meet applicable record-keeping and disclosure obligations. The processing details below identify the ground for each use in your market, including security and any legitimate interest permitted by law."
          },
          {
            "id": "P08",
            "heading": "Limits on reuse",
            "text": "Requesting a quote does not authorise campaigns or AI training. We do not use enquiry correspondence to train models. Before using information for a different purpose, we explain it and seek fresh consent where required or establish another appropriate legal basis."
          }
        ]
      },
      {
        "title": "Your choices on the site",
        "items": [
          {
            "id": "P09",
            "heading": "Optional visit measurement",
            "text": "Visit counting is off by default. If you enable it, we count views of pages and home-page sections and clicks on contact buttons by device group and type of referring site. Totals help us improve the site. The measurement record excludes messages, form fields, IP addresses and full URLs."
          },
          {
            "id": "P10",
            "heading": "Saving and changing your choice",
            "text": "Open Privacy settings in the footer to change your choice in this browser. We suspend counting on receipt of a Global Privacy Control (GPC) or Do Not Track (DNT) signal. Turning counting off applies going forward and cannot undo totals that cannot be linked back to you. After clearing browser data or changing devices you may need to choose again."
          },
          {
            "id": "P11",
            "heading": "Browser storage and demos",
            "text": "The storage table on this page explains what we store in the browser, why and when it expires. Use fictional details in demos. Simulated orders, payments and handovers to staff have no real-world effect. A demo page view may count if you opt in. Direct contact controls outside the simulation are live."
          },
          {
            "id": "P12",
            "heading": "Marketing is a separate choice",
            "text": "If a separate opt-in is offered and you choose it, we send service updates and offers only through the channel you approved. Refusal does not affect your enquiry. To stop, use the unsubscribe link, reply asking us to stop or email us. We stop marketing and keep only the permitted minimum needed to honour that choice. We may still reply about an open request."
          }
        ]
      },
      {
        "title": "Who receives information?",
        "items": [
          {
            "id": "P13",
            "heading": "Our team and service providers",
            "text": "Access to an enquiry is limited to people who need it to reply, prepare a proposal or protect the service. Hosting and storage providers support site operation and data storage. Email and communications providers deliver messages. The processing table identifies the actual recipients, their roles, data available to them, processing locations and time limits."
          },
          {
            "id": "P14",
            "heading": "Contact through other services",
            "text": "Opening a WhatsApp link may give that service technical connection details and the prefilled message text at the time the link opens. You decide whether to send it. If you contact us, we may see your number, profile name and what you share. The platform processes data for its own services under its policy. Email and telephone are alternatives."
          },
          {
            "id": "P15",
            "heading": "Processing across borders",
            "text": "Support teams or servers may be outside your country. The table identifies the countries involved, including locations with remote access, the reason for transfer and the safeguards used. Where a transfer needs specific authorisation or express consent, we make it only after meeting that requirement. Email us for details of safeguards."
          },
          {
            "id": "P16",
            "heading": "Legal disclosures",
            "text": "We may disclose only necessary information to a competent authority, court or professional adviser when required by law or lawfully needed to protect a right, resolve a dispute or respond to a security incident. We do not sell enquiry details or give them to other businesses to market their own services to you."
          }
        ]
      },
      {
        "title": "Retention and protection",
        "items": [
          {
            "id": "P17",
            "heading": "Enquiries and projects",
            "text": "We review the enquiry file when correspondence ends or a proposal is declined or expires. If no project follows, we delete the file within the period in the retention table. If a project begins, delivery and payment records have their own retention periods under our agreement and legal obligations."
          },
          {
            "id": "P18",
            "heading": "Logs and deletion",
            "text": "Security logs, records of choices and rights requests have separate time limits. At expiry we delete the information or irreversibly remove the ability to identify individuals. Backups expire on the rotation shown. We reapply deletions on restoration. Specific records needed for a legal obligation or an active dispute may be kept with restricted access until that reason ends."
          },
          {
            "id": "P19",
            "heading": "Protecting your information",
            "text": "We restrict and review access and use protected connections. No transmission or storage method is risk-free. Do not send passwords, access keys, payment details, customer records or medical information. If we need files to assess your project, agree on a suitable channel with us first and remove identifiers where possible."
          },
          {
            "id": "P20",
            "heading": "Information sent by mistake",
            "text": "Our services are aimed at businesses. We do not ask children to submit details. If a reply was meant for someone else, or sensitive information or a child’s data was sent in error, email the time and channel without repeating the contents. We assess the incident, limit access and give notices required by law."
          }
        ]
      },
      {
        "title": "Your rights and how to reach us",
        "items": [
          {
            "id": "P21",
            "heading": "Access and correction",
            "text": "Where Israel’s Protection of Privacy Law applies, section 13 gives you a right, subject to its conditions, to inspect personal information about you in a database. Under section 14, if on inspection you find it inaccurate, incomplete, unclear or out of date, you can request correction or deletion. Specific exceptions may apply."
          },
          {
            "id": "P22",
            "heading": "Other rights and withdrawal",
            "text": "Depending on applicable law, you may also have rights to information about processing, a readable copy or portability, completion or destruction of data, restriction, objection to processing or automated decisions, and human review. You can withdraw consent at any time going forward. This does not affect the lawfulness of past processing or a separate duty to retain information."
          },
          {
            "id": "P23",
            "heading": "Making a request",
            "text": "Email info@nexolary.com with your request, contact channel and approximate date. For help, call +972 52-995-0500. Do not attach identity documents to the first message. We may need proportionate verification, a signed request or proof of authority via a suitable method. We will explain what is needed, respond within the applicable time and explain any refusal and review routes as required."
          },
          {
            "id": "P24",
            "heading": "Complaints and changes",
            "text": "You may contact the Israeli Privacy Protection Authority or the competent authority in your jurisdiction, and use any available appeal or court procedure. We publish the effective date of updates here, draw attention to material changes and seek renewed consent when required."
          }
        ]
      }
    ]
  },
  "terms": {
    "title": "Website terms of use",
    "groups": [
      {
        "title": "The site and project enquiries",
        "items": [
          {
            "id": "T01",
            "heading": "Scope",
            "text": "The operator identified at the top of this page runs the site under the name Nexolary. These terms cover the public website, its demos and its contact features. The privacy notice explains how we handle personal information. You can manage visit measurement in Privacy settings."
          },
          {
            "id": "T02",
            "heading": "Service descriptions",
            "text": "We show examples of websites, shops, apps, management systems, integrations and automations we can develop. This information invites a discussion about your needs. A demo feature or mention of a tool does not determine your project’s specification, price or delivery date, or guarantee compatibility with your systems."
          },
          {
            "id": "T03",
            "heading": "What submitting the form does",
            "text": "Sending an enquiry asks us to contact you about it. It does not buy a service, book an appointment or commit you to pay. A receipt confirms arrival only. The response time shown on the site concerns the initial reply. Assessing feasibility or providing a proposal may require further information."
          },
          {
            "id": "T04",
            "heading": "Starting paid work",
            "text": "Our process requires both sides to sign a written proposal or project agreement before paid work starts. Check the parties, authority of signatories, scope and start date. If a general description differs from the project agreement, the agreement governs the project, subject to rights protected by law."
          }
        ]
      },
      {
        "title": "What we agree in writing",
        "items": [
          {
            "id": "T05",
            "heading": "Scope, fees and changes",
            "text": "A private proposal sets out deliverables, exclusions, client inputs, currency, taxes, third-party costs, payment milestones, estimated timing and acceptance tests. If you request a change, we explain its effect on timing and cost and seek written approval before implementation. This site adds no unagreed charges."
          },
          {
            "id": "T06",
            "heading": "Accounts, data and code",
            "text": "We agree which accounts will be opened in your name, how to give us revocable access and how to hand over data, documentation and training. Withdrawing access can affect work that depends on it. Rights in code, design, pre-existing components, licences and third-party tools are agreed separately from account control. Individuals retain their data rights."
          },
          {
            "id": "T07",
            "heading": "Support, suspension and cancellation",
            "text": "The agreement sets out defect coverage, changes, maintenance, renewal, hosting and support. It covers delays, stopping work, handing over completed items and calculating fees or refunds. Contact us about cancellation. All mandatory cancellation channels, deadlines and rights available to you by law remain available."
          },
          {
            "id": "T08",
            "heading": "Availability by country",
            "text": "A country, language or time zone in a selector does not mean sales or support are available there. Before accepting work we review the parties, service and applicable restrictions on contracting, payment, data transfers and technology exports. We cannot proceed where delivery is not permitted."
          }
        ]
      },
      {
        "title": "Responsible use",
        "items": [
          {
            "id": "T09",
            "heading": "Interactive demos",
            "text": "Demos use fictional records. Confirming an order, making a booking, receiving stock, switching roles or handing off a chat inside a demo does not create a transaction, charge anyone or send a real request. The demo enquiry assistant follows a script. Do not rely on it for a live decision. Ordinary contact links outside the demo are live."
          },
          {
            "id": "T10",
            "heading": "What you may share",
            "text": "Share only information you have authority to provide. Describe the workflow without customer names, employee files, financial or medical details or passwords. Agree on secure handling and confidentiality where needed before sharing trade secrets. Sending a brief lets us assess and answer it without transferring ownership or giving permission to publish it."
          },
          {
            "id": "T11",
            "heading": "Protecting others and the service",
            "text": "Do not impersonate others, spam the forms, try to access accounts or data without permission, or disrupt the site. We may restrict risky activity to the extent necessary to protect the service. If you were blocked in error, contact us for review."
          },
          {
            "id": "T12",
            "heading": "Content rights",
            "text": "You may read the pages, share links and keep a copy to evaluate our services. Rights in content, software and marks remain with their owners or licensors. Obtain permission before republishing protected work or using our logo to imply endorsement, except as permitted by law. Mention of a platform does not establish a partnership."
          }
        ]
      },
      {
        "title": "Responsibility and resolving issues",
        "items": [
          {
            "id": "T13",
            "heading": "Third-party services",
            "text": "External links may open a site or app with its own terms and privacy policy. When a shop, payment service or stock system is connected or an app submitted, the outside provider controls its decisions, fees and interfaces. We cannot guarantee approval, search ranking or a sales figure. We remain responsible for the work we agreed to do."
          },
          {
            "id": "T14",
            "heading": "Accuracy and availability",
            "text": "Technical information can change and a page may be temporarily unavailable during maintenance or an incident. Ask for written confirmation of details important to your decision. If a form fails, email or call us. The accessibility statement explains how to request an alternative."
          },
          {
            "id": "T15",
            "heading": "Rights and disputes",
            "text": "Each party’s responsibility is governed by applicable law and any valid agreement. These terms do not exclude rights, remedies or liability that cannot lawfully be excluded, including applicable consumer protections. You may seek a resolution with us, contact a competent authority or go to a court with jurisdiction. Contacting us first is not a condition for exercising your rights."
          },
          {
            "id": "T16",
            "heading": "Languages, updates and contact",
            "text": "These terms are available in Arabic, Hebrew and English. Tell us about any difference so we can clarify it. The effective date appears at the top. Updating the site does not by itself amend a signed agreement or affect accrued rights retroactively. For questions or complaints, email info@nexolary.com or call +972 52-995-0500."
          }
        ]
      }
    ]
  },
  "accessibility": {
    "title": "Accessibility statement",
    "groups": [
      {
        "title": "Getting the service you need",
        "items": [
          {
            "id": "A01",
            "heading": "If the site gets in your way",
            "text": "You can ask about a service, discuss a project or request information in another format without using the form or finishing a demo. Email info@nexolary.com or call +972 52-995-0500. Tell us which language and reply method suit you. WhatsApp is also available at that number."
          },
          {
            "id": "A02",
            "heading": "Scope of this statement",
            "text": "This statement covers Nexolary’s public website in Arabic, Hebrew and English, including services, industries, demos, the contact form and Privacy settings. Client-operated sites and apps have separate arrangements. If a link to an external service creates a barrier, tell us so we can look for another route."
          },
          {
            "id": "A03",
            "heading": "Features on the site",
            "text": "A skip link at the start of the page lets you bypass navigation and reach the main content. The form has two steps, field labels and a Back option. Choose a language in the navigation bar. Arabic and Hebrew read right to left and English left to right. You can use the browser’s built-in zoom."
          },
          {
            "id": "A04",
            "heading": "Standards and review status",
            "text": "We take account of the accessibility requirements applicable to our service, including Israeli Standard 5568 where applicable. We also target WCAG 2.2 Level AA in development. This is a design goal. We do not claim that every page and interaction has passed a comprehensive conformance audit."
          }
        ]
      },
      {
        "title": "Limitations and assistance",
        "items": [
          {
            "id": "A05",
            "heading": "Interactive demos",
            "text": "In some demos, an order status, stock count or user role changes without loading a new page. Review of all these states with screen reader users is incomplete, so some updates may be hard to notice. If you cannot follow a demo, request a written walkthrough or a guided session with our team."
          },
          {
            "id": "A06",
            "heading": "Alternatives to the form and settings",
            "text": "If the form stalls or you cannot read an error, send just a short description of what you need and a way to reply. If you have trouble changing Privacy settings, tell us the browser so we can offer instructions. We do not need your device password or access to your account to assist."
          },
          {
            "id": "A07",
            "heading": "Reporting a barrier",
            "text": "The page link, language, intended action, what happened and your preferred assistance help us investigate. Device, browser and assistive technology details are optional. No medical information is needed. A written description is enough. If you include a screenshot, hide any personal details."
          },
          {
            "id": "A08",
            "heading": "Follow-up and service arrangements",
            "text": "We review the report, try to reproduce the difficulty, offer an alternative as soon as possible and follow up on the action taken. For a meeting or document adjustment, tell us the format or communication channel that suits you. This page includes contact details, service arrangements and the date the statement was updated."
          }
        ]
      }
    ]
  },
  "fields": {
    "operator": "Site operator",
    "controller": "Data controller",
    "legalName": "Legal name",
    "legalForm": "Business status",
    "registeredIn": "Country of registration or operation",
    "registration": "Business registration number",
    "postalContact": "Correspondence address",
    "businessEmail": "Email",
    "businessPhone": "Phone",
    "privacyContact": "Privacy enquiries",
    "officer": "Data protection officer",
    "representative": "Local representative",
    "effectiveDate": "Effective date",
    "lastUpdated": "Last updated",
    "processingRegister": "How we process your data",
    "market": "Relevant jurisdiction",
    "source": "Source",
    "data": "Data categories",
    "purpose": "Purpose",
    "lawfulGround": "Legal basis",
    "outsideOrigin": "Is information processed outside your country?",
    "recipient": "Recipient and role",
    "processingCountries": "Processing and access countries",
    "safeguards": "Transfer mechanism and safeguards",
    "browserInventory": "Cookies and browser storage",
    "storageKey": "Item name",
    "technology": "Type of storage",
    "provider": "Provider",
    "category": "Essential or optional",
    "duration": "Retention period",
    "starts": "When the period starts",
    "retentionRegister": "Retention and deletion",
    "endAction": "Action on expiry",
    "exception": "Exception and review interval",
    "backups": "Backup expiry cycle",
    "settings": "Privacy settings",
    "rightsRoutes": "Rights and complaints",
    "accessContact": "Accessibility assistance",
    "coordinator": "Accessibility coordinator",
    "contactMethods": "Contact methods",
    "premises": "Access at our premises",
    "remoteHelp": "Remote service arrangements",
    "reviewScope": "Review scope and date",
    "limitations": "Known limitations and alternatives",
    "privacy": "Privacy notice",
    "terms": "Website terms of use",
    "accessibility": "Accessibility statement",
    "close": "Close",
    "necessaryOnly": "Use essential functions only",
    "enabled": "On",
    "disabled": "Off",
    "send": "Send enquiry",
    "withdraw": "Unsubscribe",
    "error": "Unable to continue"
  },
  "pending": "Not confirmed yet",
  "pendingSection": "This section will be added once the details are confirmed.",
  "see": "See:",
  "essential": "Essential",
  "provider": "Nexolary (this website)",
  "storage": [
    {
      "key": "nx_lang",
      "technology": "Cookie",
      "purpose": "Remembers the language you chose in the language menu, so the home page opens in it next time.",
      "duration": "12 months from your last choice"
    },
    {
      "key": "nx_market",
      "technology": "Cookie",
      "purpose": "Remembers the country or market you selected in the enquiry form, to fill it in next time and show matching wording.",
      "duration": "12 months from your last choice"
    },
    {
      "key": "nx_consent_v1",
      "technology": "Local storage",
      "purpose": "Remembers your choice in Privacy settings.",
      "duration": "Until you change it or clear your browser data"
    },
    {
      "key": "nx_enquiry_draft_v1",
      "technology": "Session storage",
      "purpose": "Keeps your unsent entries in the enquiry form while you move between pages.",
      "duration": "Until you close the tab or send the enquiry"
    },
    {
      "key": "nx_enquiry_attempt_v1",
      "technology": "Session storage",
      "purpose": "A random code that stops the same enquiry from being saved twice.",
      "duration": "Until you close the tab or the enquiry is sent"
    }
  ]
};

export default legal;
