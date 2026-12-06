/** Site-wide content you may want to edit in one place. */

export const NAV_LINKS = [
  { href: "/shop", label: "Shop" },
  { href: "/about", label: "About" },
  { href: "/faq", label: "FAQ" },
  { href: "/contact", label: "Contact" },
] as const;

/**
 * Demo switch. Off unless NEXT_PUBLIC_DEMO_ORDERS=1 in a non-production build. While true, if the order backend is down or not set up (server/network
 * failure), the form still shows a friendly "Order placed" screen, but NOTHING IS SAVED.
 */
export const DEMO_ORDERS =
  process.env.NODE_ENV !== "production" && process.env.NEXT_PUBLIC_DEMO_ORDERS === "1";

/**
 * Fill these in and they appear on the Contact page. Empty ones are hidden.
 * instagram: full profile URL · whatsapp: digits with country code (e.g. 919876543210) · email: address
 */
export const CONTACT = {
  instagram: "",
  whatsapp: "917208796136",
  email: "",
};

/** Phone and WhatsApp number shown to students who need more than the daily limit. */
export const PHONE = { display: "+91 72087 96136", whatsapp: CONTACT.whatsapp } as const;

/** wa.me link with a ready-to-send message. */
export const whatsappUrl = (message: string): string => `https://wa.me/${PHONE.whatsapp}?text=${encodeURIComponent(message)}`;

/** Add teammates and they appear on the About page. Empty list hides the section. */
export const TEAM: readonly { name: string; role: string }[] = [];
