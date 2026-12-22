import type { SVGProps } from "react";

type P = SVGProps<SVGSVGElement> & { size?: number };

function base({ size = 20, ...rest }: P) {
  return {
    width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.8,
    strokeLinecap: "round" as const, strokeLinejoin: "round" as const, "aria-hidden": true, focusable: false, ...rest,
  };
}

export const IconArrow = (p: P) => (<svg {...base(p)}><path d="M5 12h14M13 6l6 6-6 6" /></svg>);
export const IconCheck = (p: P) => (<svg {...base(p)}><path d="M5 12.5l4.2 4.2L19 7" /></svg>);
export const IconMenu = (p: P) => (<svg {...base(p)}><path d="M4 7h16M4 12h16M4 17h16" /></svg>);
export const IconClose = (p: P) => (<svg {...base(p)}><path d="M6 6l12 12M18 6L6 18" /></svg>);
export const IconGlobe = (p: P) => (<svg {...base(p)}><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3c2.5 2.7 3.8 5.7 3.8 9s-1.3 6.3-3.8 9c-2.5-2.7-3.8-5.7-3.8-9S9.5 5.7 12 3z" /></svg>);
export const IconMail = (p: P) => (<svg {...base(p)}><rect x="3" y="5" width="18" height="14" rx="2" /><path d="M3.5 6.5L12 13l8.5-6.5" /></svg>);
export const IconPhone = (p: P) => (<svg {...base(p)}><path d="M5 4h4l2 5-2.5 1.5a11 11 0 005 5L15 13l5 2v4a2 2 0 01-2 2A16 16 0 013 6a2 2 0 012-2" /></svg>);
export const IconChat = (p: P) => (<svg {...base(p)}><path d="M4 19.5l1.3-3.8A8 8 0 1112 20a8 8 0 01-3.9-1z" /></svg>);
export const IconReset = (p: P) => (<svg {...base(p)}><path d="M4 12a8 8 0 108-8H8M8 4L5 7l3 3" /></svg>);
export const IconUndo = (p: P) => (<svg {...base(p)}><path d="M9 14L4 9l5-5M4 9h10a6 6 0 010 12h-3" /></svg>);
export const IconAlert = (p: P) => (<svg {...base(p)}><path d="M12 3l9.5 17h-19z" /><path d="M12 10v4M12 17.5v.01" /></svg>);
export const IconBox = (p: P) => (<svg {...base(p)}><path d="M3 7.5L12 3l9 4.5v9L12 21l-9-4.5z" /><path d="M3 7.5l9 4.5 9-4.5M12 12v9" /></svg>);
export const IconLayers = (p: P) => (<svg {...base(p)}><path d="M12 3l9 5-9 5-9-5z" /><path d="M3 13l9 5 9-5" /></svg>);
export const IconApp = (p: P) => (<svg {...base(p)}><rect x="6" y="2.5" width="12" height="19" rx="2.5" /><path d="M10.5 18.5h3" /></svg>);
export const IconFlow = (p: P) => (<svg {...base(p)}><rect x="3" y="3" width="7" height="7" rx="1.5" /><rect x="14" y="14" width="7" height="7" rx="1.5" /><path d="M6.5 10v4a3 3 0 003 3H14" /></svg>);
export const IconSpark = (p: P) => (<svg {...base(p)}><path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5L18 18M6 18l2.5-2.5M15.5 8.5L18 6" /></svg>);
export const IconStore = (p: P) => (<svg {...base(p)}><path d="M4 9l1.5-5h13L20 9M4 9h16v11H4zM4 9a2.7 2.7 0 005.3 0 2.7 2.7 0 005.4 0 2.7 2.7 0 005.3 0" /></svg>);
export const IconPlug = (p: P) => (<svg {...base(p)}><path d="M9 3v5M15 3v5M6 8h12v3a6 6 0 01-12 0zM12 17v4" /></svg>);
export const IconShield = (p: P) => (<svg {...base(p)}><path d="M12 3l8 3v6c0 4.5-3.4 8.2-8 9-4.6-.8-8-4.5-8-9V6z" /></svg>);
export const IconUser = (p: P) => (<svg {...base(p)}><circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0116 0" /></svg>);
export const IconBook = (p: P) => (<svg {...base(p)}><path d="M4 5a2 2 0 012-2h13v16H6a2 2 0 00-2 2zM4 5v16" /></svg>);
export const IconDoc = (p: P) => (<svg {...base(p)}><path d="M6 3h8l5 5v13H6z" /><path d="M14 3v5h5M9 13h7M9 17h5" /></svg>);
export const IconHandshake = (p: P) => (<svg {...base(p)}><path d="M3 12l4-4 5 3 5-3 4 4-6 6-3-2-3 2z" /></svg>);

export const GROUP_ICONS = [IconLayers, IconApp, IconFlow, IconSpark, IconStore, IconPlug];
export const TERM_ICONS = [IconUser, IconBook, IconPlug, IconDoc, IconHandshake];
/** "What stays with you": accounts, documentation, training, support terms (home card and process page). */
export const OWN_ICONS = [IconShield, IconDoc, IconUser, IconBook];
export const IconCalendar = (p: P) => (<svg {...base(p)}><rect x="3.5" y="5" width="17" height="15.5" rx="2.5" /><path d="M3.5 10h17M8 3v4M16 3v4" /></svg>);
export const IconTruck = (p: P) => (<svg {...base(p)}><path d="M3 6h11v10H3zM14 10h4l3 3v3h-7" /><circle cx="7" cy="17.5" r="1.8" /><circle cx="17" cy="17.5" r="1.8" /></svg>);
export const IconUtensils = (p: P) => (<svg {...base(p)}><path d="M7 3v8M4.5 3v5a2.5 2.5 0 005 0V3M7 11v10M17 21V3c-2.2 1.2-3.5 3.6-3.5 7v3H17" /></svg>);
export const IconCart = (p: P) => (<svg {...base(p)}><path d="M3 4h2.5l2.2 11h10.6L20.5 7H7" /><circle cx="9" cy="19.5" r="1.4" /><circle cx="17" cy="19.5" r="1.4" /></svg>);
export const IconWrench = (p: P) => (<svg {...base(p)}><path d="M14.5 4.5a4.5 4.5 0 00-5.8 5.8L3.5 15.5 6.5 18.5l5.2-5.2a4.5 4.5 0 005.8-5.8L15 10l-2-2z" /></svg>);
export const IconChart = (p: P) => (<svg {...base(p)}><path d="M4 20V4M4 20h16M8 16v-4M12 16V8M16 16v-6" /></svg>);
export const IconBot = (p: P) => (<svg {...base(p)}><rect x="4" y="8" width="16" height="11" rx="3" /><path d="M12 4v4M9 13h.01M15 13h.01M9.5 16.5h5" /></svg>);

/** One icon per demo id. */
export const DEMO_ICONS = {
  b2b: IconTruck, field: IconWrench, restaurant: IconUtensils, shop: IconCart,
  erp: IconChart, crm: IconHandshake, booking: IconCalendar, assistant: IconBot,
} as const;

/* ---- Menu icons (Lucide-style line icons, drawn on the same 24px grid) ---- */
export const IconChevronDown = (p: P) => (<svg {...base(p)}><path d="M6 9l6 6 6-6" /></svg>);
export const IconMonitor = (p: P) => (<svg {...base(p)}><rect x="3" y="4" width="18" height="12.5" rx="2" /><path d="M8.5 20.5h7M12 16.5v4" /></svg>);
export const IconMapPin = (p: P) => (<svg {...base(p)}><path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0113 0c0 5.4-6.5 11-6.5 11z" /><circle cx="12" cy="10" r="2.4" /></svg>);
export const IconCloud = (p: P) => (<svg {...base(p)}><path d="M7 18.5a4.5 4.5 0 01-.6-8.96A6 6 0 0117.8 8.6 4.3 4.3 0 0117.5 18.5z" /></svg>);
export const IconDashboard = (p: P) => (<svg {...base(p)}><rect x="3" y="3" width="7.5" height="9" rx="1.5" /><rect x="13.5" y="3" width="7.5" height="5" rx="1.5" /><rect x="13.5" y="11" width="7.5" height="10" rx="1.5" /><rect x="3" y="15" width="7.5" height="6" rx="1.5" /></svg>);
export const IconUsers = (p: P) => (<svg {...base(p)}><circle cx="9" cy="8" r="3.5" /><path d="M2.5 20a6.5 6.5 0 0113 0M16 4.6a3.5 3.5 0 010 6.8M18 14.2a6.5 6.5 0 013.5 5.8" /></svg>);
export const IconKey = (p: P) => (<svg {...base(p)}><circle cx="8" cy="15" r="4.5" /><path d="M11.2 11.8L20 3M16.5 6.5l2.5 2.5M14 9l2 2" /></svg>);
export const IconRoute = (p: P) => (<svg {...base(p)}><circle cx="6" cy="19" r="2.5" /><circle cx="18" cy="5" r="2.5" /><path d="M8.5 19H16a3.5 3.5 0 000-7H8a3.5 3.5 0 010-7h7.5" /></svg>);
export const IconGift = (p: P) => (<svg {...base(p)}><rect x="3.5" y="8" width="17" height="4.5" rx="1" /><path d="M5 12.5V21h14v-8.5M12 8v13M12 8S10.8 3.5 8.2 3.5a2.2 2.2 0 000 4.5H12zM12 8s1.2-4.5 3.8-4.5a2.2 2.2 0 010 4.5H12z" /></svg>);
export const IconLifeBuoy = (p: P) => (<svg {...base(p)}><circle cx="12" cy="12" r="9" /><circle cx="12" cy="12" r="3.8" /><path d="M5.6 5.6l3.7 3.7M14.7 14.7l3.7 3.7M18.4 5.6l-3.7 3.7M9.3 14.7l-3.7 3.7" /></svg>);
export const IconHardHat = (p: P) => (<svg {...base(p)}><path d="M3 17.5h18M4.5 17.5V15a7.5 7.5 0 0115 0v2.5M10 7.6V5.5h4v2.1M9.5 8l.5 4M14.5 8l-.5 4" /></svg>);
export const IconBag = (p: P) => (<svg {...base(p)}><path d="M5 7.5h14l-1 13H6z" /><path d="M9 10V6.5a3 3 0 016 0V10" /></svg>);
export const IconTrend = (p: P) => (<svg {...base(p)}><path d="M3 17l6-6 4 4 8-8" /><path d="M15 7h6v6" /></svg>);
export const IconRocket = (p: P) => (<svg {...base(p)}><path d="M12 15l-3-3c1.2-4.6 4.5-8.3 10.5-9-.6 6-4.4 9.3-9 10.5z" /><path d="M9 12H5l2.5-3.5h4M12 15v4l3.5-2.5v-4M6.5 16c-1.5.6-2.5 2.5-2.5 4 1.5 0 3.4-1 4-2.5" /></svg>);

/** One icon per service slug (unique inside the services menu). */
export const SERVICE_ICONS = {
  websites: IconMonitor, commerce: IconCart, "local-search": IconMapPin, mobile: IconApp, saas: IconCloud,
  erp: IconDashboard, crm: IconUsers, analytics: IconChart, portals: IconKey, automation: IconBot,
  restaurants: IconUtensils, bookings: IconCalendar, "field-service": IconRoute, wholesale: IconBox, loyalty: IconGift,
  integrations: IconPlug, maintenance: IconLifeBuoy,
} as const;

/** One icon per industry slug. */
export const INDUSTRY_ICONS = {
  distributors: IconTruck, contractors: IconHardHat, restaurants: IconUtensils, retail: IconBag,
  appointments: IconCalendar, "growing-teams": IconTrend, founders: IconRocket,
} as const;
export const IconClock = (p: P) => (<svg {...base(p)}><circle cx="12" cy="12" r="8.5" /><path d="M12 7.5V12l3 2" /></svg>);
