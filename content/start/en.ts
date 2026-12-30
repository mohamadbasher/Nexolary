import type { StartCopy } from "./types";

/** English copy of the ad landing pages (for the owner's review; the ads run in Hebrew and Arabic). */
const en: StartCopy = {
  ui: {
    cta: "Tell us about your idea",
    whatsapp: "Message us on WhatsApp",
    includedTitle: "What you get",
    forYouTitle: "Is this for you?",
    stepsTitle: "How it works",
    stepsSub: "Four clear stages. You approve each one before we move on.",
    steps: [
      { t: "A short conversation", d: "Tell us about your idea and your business. We ask a few questions to understand what you need." },
      { t: "A written proposal", d: "You receive the scope, the timeline and what is and isn't included, in writing, before you commit to anything." },
      { t: "Design and build", d: "We design the screens with you, then build in small steps you can try along the way." },
      { t: "Launch and handover", d: "We go live together. The accounts are in your name, and we show you how everything works." },
    ],
    whyTitle: "Why Nexolary",
    needsTitle: "What we'll need from you",
    faqTitle: "Common questions",
    ctaTitle: "Ready to start?",
    ctaText: "Tell us about your idea. We'll reply with a few questions, and if we can help, we'll send you a tailored proposal.",
  },
  offers: {
    apps: {
      title: "Apps for iPhone and Android for new businesses",
      eyebrow: "Apps for iPhone and Android",
      h1: "Turn your idea into an app for iPhone and Android",
      lead: "For new businesses and anyone with an app idea. We design, build and test your app with you, and help you publish it on the App Store and Google Play under your own accounts.",
      included: [
        "Screen designs you approve before we start building",
        "An app for both iPhone and Android",
        "An admin panel for your users, content or orders",
        "Sign-in, notifications and payments when your app needs them",
        "Test versions to try on your own phone before launch",
        "Help publishing on the App Store and Google Play",
      ],
      forYou: [
        { t: "You have an app idea", d: "You know what people should be able to do in it, but not where to start. We help you shape a first version." },
        { t: "You're starting a business", d: "Your customers should be able to order, book or sign up from their phone from day one." },
        { t: "Your business is growing", d: "You want an app of your own for your customers or your team, instead of calls and messages." },
      ],
      needs: [
        "Your idea, and someone who answers our questions and approves each stage",
        "Apple and Google developer accounts in your business's name (we guide you through opening them)",
        "Your logo and texts, or we help you write them",
      ],
      faqs: [
        { q: "How much does an app cost?", a: "It depends on what the app needs to do. After a short conversation we send you a written proposal with the scope, the timeline and the price, so you know exactly what you're getting." },
        { q: "How long does it take?", a: "It depends on the scope. Your proposal includes a written timeline with checkpoints, and you see the progress along the way." },
        { q: "Do I need both iPhone and Android?", a: "Usually yes, so no customer is left out. In most cases we build one app that runs on both, so every update reaches both." },
        { q: "Will you publish the app on the App Store and Google Play?", a: "Yes. We prepare and submit it with you, from your own accounts. The review and approval are up to Apple and Google." },
        { q: "Who owns the app?", a: "You do. The accounts and data are in your name, and you can remove our access at any time." },
        { q: "Can I start small and add features later?", a: "Yes. Many new businesses start with a first version and add features as they grow. We plan the app so that adding is easy." },
      ],
    },
    websites: {
      title: "Websites for new businesses",
      eyebrow: "Websites",
      h1: "A professional website that helps customers find you and get in touch",
      lead: "For new and growing businesses. Clear pages that load fast on phones, in Hebrew, Arabic or English, with a form that sends every enquiry straight to you.",
      included: [
        "A design that fits your brand, tested on phones and computers",
        "Pages in Hebrew, Arabic and English, as you need",
        "A contact form and a WhatsApp button that send enquiries straight to you",
        "An editor to update texts, photos and opening hours yourself",
        "Built so Google can read it well: fast, with clear titles and a tidy structure",
        "Domain and hosting set up in your name",
      ],
      forYou: [
        { t: "You're opening a business", d: "You need a website that explains what you offer and makes it easy for customers to contact you." },
        { t: "You only have Instagram or Facebook", d: "A website of your own looks more professional, and people can find it on Google." },
        { t: "Your current website is outdated", d: "It's slow on phones, hard to update, or no longer reflects your business." },
      ],
      needs: [
        "Your logo, photos and the main things you want to say (we help with the texts)",
        "A domain name, or we help you choose one and register it in your name",
        "Someone who approves the pages",
      ],
      faqs: [
        { q: "How much does a website cost?", a: "It depends on the number of pages, the languages and the features. After a short conversation we send you a written proposal with the scope, the timeline and the price." },
        { q: "How long does it take?", a: "It depends on the scope. Your proposal includes a written timeline with checkpoints, and you see the progress along the way." },
        { q: "Can I update the website myself?", a: "Yes. We set up an editor for the parts that change often, like services, photos and opening hours, and show you how to use it." },
        { q: "Will my website show up on Google?", a: "We build it so search engines can read it well: fast pages, clear titles and a clean structure. Nobody can honestly promise first place, but a well-built website is the right start." },
        { q: "Can the website be in Hebrew and Arabic?", a: "Yes. We build right-to-left websites in Hebrew and Arabic, and in English too, with a language switch." },
        { q: "Who owns the website and the domain?", a: "You do. The domain and the accounts are registered in your name, and you can remove our access at any time." },
      ],
    },
    "online-shops": {
      title: "Online shops for new businesses",
      eyebrow: "Online shops",
      h1: "Your own online shop, ready for orders and payments",
      lead: "For new businesses and shops that want to sell online. Customers order and pay on your site, and you manage products, orders and deliveries in one place.",
      included: [
        "A shop design that fits your brand and is easy to buy from on a phone",
        "Products with photos, sizes, colours and stock",
        "Card payments through a payment provider, with the account in your name",
        "Delivery, pickup and returns set up the way you work",
        "An admin panel for products, orders and customers",
        "The right platform for you: Shopify, WooCommerce or custom-built",
      ],
      forYou: [
        { t: "You're starting to sell", d: "You have products and want customers to be able to order and pay online." },
        { t: "You sell on Instagram or WhatsApp", d: "Orders arrive in messages and get lost. A shop keeps orders, payments and stock in one place." },
        { t: "You have a physical shop", d: "You want to sell online too, without selling the last item twice." },
      ],
      needs: [
        "Your product list with prices and photos",
        "An account with a payment provider in your business's name (we help you choose)",
        "How you deliver: shipping, pickup or both",
      ],
      faqs: [
        { q: "How much does an online shop cost?", a: "It depends on the number of products, the features and the systems to connect. After a short conversation we send you a written proposal with the scope, the timeline and the price." },
        { q: "How long does it take?", a: "It depends on the scope. Your proposal includes a written timeline with checkpoints, and you see the progress along the way." },
        { q: "Shopify, WooCommerce or custom-built?", a: "It depends on your products, the systems to connect and who will run the shop. We compare the options against your real needs before we recommend one." },
        { q: "Can customers pay by card?", a: "Yes, through a payment provider with the account in your business's name. We connect it and test payments before launch." },
        { q: "Can the shop be in Hebrew and Arabic?", a: "Yes. In Hebrew, Arabic or English, or in several languages with a switch." },
        { q: "Who owns the shop?", a: "You do. The shop, the domain and the payment accounts are opened in your business's name." },
      ],
    },
  },
};

export default en;
