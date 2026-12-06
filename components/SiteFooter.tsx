import Link from "next/link";
import { NAV_LINKS, PHONE, whatsappUrl } from "@/lib/site";
import { Logo } from "./Logo";

const col = "text-sm font-semibold uppercase tracking-[0.12em] text-white/50";
const link = "inline-flex min-h-9 items-center text-[15px] text-white/80 transition-colors hover:text-white";

export function SiteFooter() {
  return (
    <footer className="mt-auto bg-fg text-white">
      <div className="mx-auto grid max-w-5xl gap-10 px-5 py-14 sm:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div>
          <Logo on="dark" className="h-8" />
          <p className="mt-4 max-w-[28ch] text-white/70">Magnet stickers that make your corner look like you. Made by batchmates, for batchmates.</p>
        </div>
        <div>
          <p className={col}>Shop</p>
          <ul className="mt-3">
            <li><Link href="/shop" className={link}>All designs</Link></li>
            <li><Link href="/order?variant=custom" className={link}>Personalize</Link></li>
            <li><Link href="/cart" className={link}>Cart</Link></li>
          </ul>
        </div>
        <div>
          <p className={col}>Company</p>
          <ul className="mt-3">
            {NAV_LINKS.filter((l) => l.href !== "/shop").map((l) => (
              <li key={l.href}><Link href={l.href} className={link}>{l.label}</Link></li>
            ))}
          </ul>
        </div>
        <div>
          <p className={col}>Talk to us</p>
          <ul className="mt-3">
            <li><a href={whatsappUrl("Hi stickNStay!")} target="_blank" rel="noopener noreferrer" className={link}>WhatsApp</a></li>
            <li><a href={`tel:+${PHONE.whatsapp}`} className={link}>{PHONE.display}</a></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10">
        <p className="mx-auto max-w-5xl px-5 py-5 text-sm text-white/50">© stickNstay · A marketing project at IBS Mumbai · Cash on delivery</p>
      </div>
    </footer>
  );
}
