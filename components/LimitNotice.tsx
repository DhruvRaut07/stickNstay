import { PHONE, whatsappUrl } from "@/lib/site";

/**
 * Shown when a student has hit the daily limit (or is about to): how to order more. The number can be called
 * or messaged on WhatsApp, and the WhatsApp button opens a ready-to-send message.
 */
export function LimitNotice({ limit, bsp, className = "" }: { limit: number; bsp?: string; className?: string }) {
  const message = `Hi stickNstay! I've reached today's limit of ${limit} magnets and would like to order more.${bsp ? ` My BSP number is ${bsp}.` : ""}`;
  return (
    <div role="note" className={`rounded-2xl border border-line bg-accent/40 p-4 text-sm ${className}`}>
      <p className="font-semibold">Need more than {limit} in a day?</p>
      <p className="mt-1 text-muted">
        Call or WhatsApp us on{" "}
        <a href={`tel:+${PHONE.whatsapp}`} className="font-semibold text-fg underline underline-offset-2">
          {PHONE.display}
        </a>{" "}
        and we&apos;ll sort it out.
      </p>
      <a href={whatsappUrl(message)} target="_blank" rel="noopener noreferrer" className="btn press mt-3 h-11 px-5 text-sm">
        WhatsApp us
      </a>
    </div>
  );
}
