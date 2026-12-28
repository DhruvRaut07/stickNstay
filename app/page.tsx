import Image from "next/image";
import Link from "next/link";
import { Batch } from "@/components/apple/Batch";
import { StickerFan } from "@/components/pop/StickerFan";
import { StickerWall } from "@/components/pop/StickerWall";
import { FAN } from "@/components/pop/stickers";
import { SCENES } from "@/components/apple/Scenes";
import { SizeStory } from "@/components/apple/SizeStory";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { imagesIn } from "@/lib/images";
import { getDailyLimit, getPrices } from "@/lib/settings";
import { PHONE, whatsappUrl } from "@/lib/site";

const wrap = "mx-auto max-w-[1100px] px-4 sm:px-6";
const bigH = "font-bold tracking-[-0.03em] text-balance";
const tile = "relative overflow-hidden rounded-[28px] p-7 sm:rounded-[36px] sm:p-10";

const STEPS = [
  ["Verify", "Your BSP number and college email. Only IBS Mumbai batchmates can order."],
  ["Choose", "A ready-made design, or your own photo in the size you like."],
  ["Pay on delivery", "We hand it over on campus. You pay cash. No card, no UPI."],
] as const;

function Chevron() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
      <path d="M9 5l7 7-7 7" />
    </svg>
  );
}

const textLink = "inline-flex min-h-11 items-center gap-1 text-lg font-bold text-link hover:underline";

export default async function Home() {
  const [prices, limit] = await Promise.all([getPrices(), getDailyLimit()]);
  const hero = imagesIn("home/hero");
  // The two big stickers in the closing band. Different designs from the fridge tile above, straight from the catalog.
  const closeStickers = [
    { src: "/products/shop/products/desi-hinglish/khush-raho.webp" },
    { src: "/products/shop/products/vibes-quotes/you-were-born-original.webp" },
  ];
  const top = Math.max(...Object.values(prices.sizes));

  return (
    <div className="pop">
      <SiteHeader />

      <main>
        {/* Hero: aurora backdrop, one headline, a fan of real designs */}
        <section className="relative overflow-hidden pt-12 text-center sm:pt-20">
          <div aria-hidden="true" className="aurora"><i /><i /><i /></div>
          <div className={`${wrap} relative`}>
            <p className="mx-auto inline-flex items-center gap-2 rounded-full border border-line bg-white px-4 py-1.5 text-sm font-semibold">
              <span aria-hidden="true" className="size-2.5 rounded-full bg-[var(--pop-mint)]" /> Made for IBS Mumbai
            </p>
            <h1 className={`mx-auto mt-5 max-w-[14ch] text-[clamp(2.7rem,9vw,6.4rem)] leading-[1.02] ${bigH}`}>
              Make your space look <span className="relative inline-block whitespace-nowrap"><span aria-hidden="true" className="absolute inset-x-[-0.1em] bottom-[0.05em] top-[0.45em] -z-10 -rotate-1 rounded-md bg-accent" />like you.</span>
            </h1>
            <p className="mx-auto mt-5 max-w-[34ch] text-xl text-muted sm:mt-6 sm:text-2xl">
              Magnet stickers, ready-made or made from your own photo. Pay cash when it&apos;s in your hands.
            </p>
            <div className="mt-8 flex flex-col items-center justify-center gap-1 sm:flex-row sm:gap-6">
              <Link href="/shop" className="btn btn-night press h-12 px-8 text-lg">Shop designs · ₹{prices.basic}</Link>
              <Link href="/order?variant=custom" className={textLink}>Personalize yours <Chevron /></Link>
            </div>
          </div>
          <dl className="relative mx-auto mt-10 grid max-w-2xl grid-cols-3 divide-x divide-line rounded-2xl border border-line bg-white/80 py-4 text-center sm:mt-12">
            {[[`₹${prices.basic}`, "ready-made"], ["10 × 7 cm", "default size"], ["Cash", "on delivery"]].map(([v, l]) => (
              <div key={l} className="px-2">
                <dt className="text-xl font-bold tracking-[-0.02em] sm:text-2xl">{v}</dt>
                <dd className="text-xs text-muted sm:text-sm">{l}</dd>
              </div>
            ))}
          </dl>
          <div className="relative mt-6 pt-16 sm:mt-8 sm:pt-28">
            <span aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 select-none text-center text-[clamp(6rem,24vw,19rem)] leading-[0.82] font-black tracking-[-0.06em] text-[rgba(75,47,214,0.1)]">STICK</span>
            <StickerFan />
          </div>
        </section>

        {/* A slow line of words keeps the page alive between sections */}
        <div aria-hidden="true" className="marquee border-y border-line bg-[var(--pop-pink)] py-4">
          <div className="marquee-track text-2xl font-bold tracking-[-0.01em] sm:text-4xl">
            {[0, 1].map((c) => (
              <div key={c} className="flex flex-none items-center">
                {["stick it", "move it", "restick it", "stay cute", "make it yours"].flatMap((w, r) => [0, 1].map((x) => (
                  <span key={`${r}-${x}`} className="mr-8 inline-flex items-center gap-8 whitespace-nowrap">
                    {w}
                    <svg viewBox="0 0 24 24" className="size-6 flex-none text-fg sm:size-8" fill="currentColor"><path d="M12 0c1 7 5 11 12 12-7 1-11 5-12 12-1-7-5-11-12-12 7-1 11-5 12-12z" /></svg>
                  </span>
                )))}
              </div>
            ))}
          </div>
        </div>

        {/* Highlights: bento grid (layout adapted from "Feature Bento" on 21st.dev, restyled and filled with our own facts) */}
        <section className={`${wrap} py-20 sm:py-32`}>
          <h2 className={`max-w-[18ch] text-[clamp(2rem,6vw,4rem)] leading-[1.04] ${bigH}`}>Small magnet. Big difference.</h2>
          <Batch>
            <div className="mt-10 grid gap-4 sm:mt-14 md:auto-rows-[250px] md:grid-cols-3">
              <div data-b className={`${tile} bg-[linear-gradient(145deg,#8a6dff,#4b2fd6_70%)] text-white md:col-span-2 md:row-span-2`}>
                <p className="inline-flex items-center gap-2 rounded-full bg-white/20 px-3 py-1 text-sm font-bold uppercase tracking-[0.12em]"><span className="size-2 rounded-full bg-[var(--pop-mint)]" />Stick</p>
                <h3 className="mt-4 max-w-[12ch] text-[clamp(2rem,5vw,3.6rem)] leading-[1.04] font-bold tracking-[-0.02em]">No glue. No nails. No stress.</h3>
                <p className="mt-4 max-w-[30ch] text-lg text-white/85">Stick it on a fridge, locker, cupboard or whiteboard. Move it whenever your mood changes.</p>
                <div aria-hidden="true" className="relative mt-8 h-56 sm:absolute sm:inset-x-0 sm:bottom-0 sm:mt-0 sm:h-[44%]">
                  <div className="absolute inset-x-[10%] bottom-0 top-0 rounded-t-[24px] bg-[linear-gradient(100deg,#e4e8ec,#fbfcfd_35%,#d9dee3_70%,#eef0f3)]">
                    <div className="absolute right-[7%] top-[10%] h-[34%] w-[3%] rounded-full bg-[linear-gradient(90deg,#aab0b8,#f3f5f7_45%,#9aa1aa)]" />
                    <div className="absolute left-[8%] top-[14%] w-[30%] rotate-[-6deg] shadow-[0_10px_16px_-6px_rgba(0,0,0,0.6)]"><div className="aspect-[5/7] overflow-hidden rounded-[5px] bg-white p-1"><Image src={FAN[2].src} alt="" width={400} height={400} className="size-full object-contain" /></div></div>
                    <div className="absolute left-[40%] top-[26%] w-[30%] rotate-[5deg] shadow-[0_10px_16px_-6px_rgba(0,0,0,0.6)]"><div className="aspect-[5/7] overflow-hidden rounded-[5px] bg-white p-1"><Image src={FAN[4].src} alt="" width={400} height={400} className="size-full object-contain" /></div></div>
                  </div>
                </div>
              </div>
              <div data-b className={`${tile} flex flex-col justify-between bg-accent`}>
                <p className="text-sm font-bold uppercase tracking-[0.14em]">Ready-made · 10 × 7 cm</p>
                <p className="text-[clamp(3.6rem,8vw,5rem)] leading-none font-bold tracking-[-0.03em]">₹{prices.basic}</p>
              </div>
              <Link data-b href="/order?variant=custom" className={`${tile} group flex flex-col justify-between bg-fg text-white`}>
                <div className="flex items-start justify-between">
                  <span className="rounded-full bg-white/20 px-3 py-1 text-xs font-bold uppercase tracking-[0.12em]">Personalize</span>
                  <span aria-hidden="true" className="flex size-10 items-center justify-center rounded-full bg-white/20 text-xl transition-transform group-hover:rotate-45">↗</span>
                </div>
                <h3 className="text-2xl leading-tight font-bold">Your photo,<br />your size.</h3>
              </Link>
              <div data-b className={`${tile} flex flex-col justify-center bg-[var(--pop-pink)]`}>
                <p className="text-5xl leading-none font-bold">{limit}</p>
                <p className="mt-2 text-sm font-bold uppercase tracking-[0.14em]">per student, per day</p>
                <a href={whatsappUrl("Hi stickNStay! I'd like to order a large batch.")} target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex min-h-11 items-center gap-1 font-bold underline-offset-4 hover:underline">
                  Need more? WhatsApp us <Chevron />
                </a>
              </div>
              <div data-b className={`${tile} flex flex-col justify-center bg-[var(--pop-mint)]`}>
                <p className="text-sm font-bold uppercase tracking-[0.14em]">Pay</p>
                <h3 className="mt-2 text-3xl leading-[1.05] font-bold tracking-[-0.02em]">Cash on delivery.</h3>
                <p className="mt-2">No card, no UPI.</p>
              </div>
            </div>
          </Batch>
        </section>

        {/* A wall of real designs */}
        <section aria-labelledby="wall-heading" className="overflow-hidden border-y border-line bg-paper py-16 sm:py-24">
          <div className={`${wrap} mb-10 text-center`}>
            <h2 id="wall-heading" className={`mx-auto max-w-[16ch] text-[clamp(2rem,6vw,4rem)] leading-[1.04] ${bigH}`}>70+ designs. Find yours.</h2>
            <Link href="/shop" className={`${textLink} mt-2`}>Browse the shop <Chevron /></Link>
          </div>
          <StickerWall />
        </section>

        {/* Where it sticks */}
        <section className={`${wrap} py-20 sm:py-32`}>
          <h2 className={`max-w-[16ch] text-[clamp(2rem,6vw,4rem)] leading-[1.04] ${bigH}`}>Sticks anywhere a magnet does.</h2>
          <Batch>
            <ul className="mt-10 grid grid-cols-2 gap-3 sm:mt-14 sm:gap-5 lg:grid-cols-4">
              {SCENES.map((sc) => (
                <li key={sc.name} data-b>
                  <div className={`relative aspect-[4/5] overflow-hidden rounded-[24px] sm:rounded-[32px] ${sc.bg}`} aria-hidden="true">{sc.art}</div>
                  <h3 className="mt-3 text-xl font-bold tracking-[-0.01em]">{sc.name}</h3>
                  <p className="text-muted">{sc.note}</p>
                </li>
              ))}
            </ul>
          </Batch>
        </section>

        {/* Pick a size */}
        <section className="bg-paper" aria-labelledby="size-heading">
          <div className={`${wrap} pt-20 text-center sm:pt-32`}>
            <h2 id="size-heading" className={`mx-auto max-w-[14ch] text-[clamp(2.2rem,7vw,5rem)] leading-[1.02] ${bigH}`}>Pick a size. Any size.</h2>
            <p className="mx-auto mt-4 max-w-[34ch] text-xl text-muted">Four sizes, in portrait or landscape. The price follows.</p>
          </div>
          <div className="py-12 sm:py-16">
            <SizeStory sizes={prices.sizes} image={hero[0]?.src ?? null} />
          </div>
        </section>

        {/* Two ways */}
        <section id="prices" className={`${wrap} scroll-mt-16 py-20 sm:py-32`}>
          <h2 className={`text-center text-[clamp(2rem,6vw,4rem)] leading-[1.04] ${bigH}`}>Two ways to stick.</h2>
          <Batch>
            <div className="mt-10 grid gap-4 sm:mt-14 sm:gap-5 md:grid-cols-2">
              <div data-b className={`${tile} flex flex-col bg-surface`}>
                <h3 className="text-3xl font-bold tracking-[-0.02em]">Ready-made</h3>
                <p className="mt-1 text-lg text-muted">Designs picked by us. 10 × 7 cm.</p>
                <p className="mt-8 text-[clamp(3.6rem,10vw,5.5rem)] leading-none font-bold tracking-[-0.03em]">₹{prices.basic}</p>
                <p className="mt-1 text-muted">each</p>
                <Link href="/shop" className="btn btn-night press mt-8 h-12 w-full sm:w-auto sm:self-start sm:px-8">Shop designs</Link>
              </div>
              <div data-b className={`${tile} flex flex-col bg-fg text-white`}>
                <h3 className="text-3xl font-bold tracking-[-0.02em]">Personalization</h3>
                <p className="mt-1 text-lg text-white/70">Your photo, your size.</p>
                <p className="mt-8 text-[clamp(3.6rem,10vw,5.5rem)] leading-none font-bold tracking-[-0.03em] text-accent">
                  <span className="mr-2 text-xl font-semibold text-white/60">from</span>₹{prices.custom}
                </p>
                <ul className="mt-6 space-y-2" aria-label="Sizes and prices">
                  {Object.entries(prices.sizes).map(([k, v]) => (
                    <li key={k} className="grid grid-cols-[1fr_auto] items-center gap-3 text-base">
                      <span className="text-white/80">{k.replace("x", " × ")} in</span>
                      <span className="font-bold tabular-nums">₹{v}</span>
                      <span aria-hidden="true" className="col-span-2 h-1 overflow-hidden rounded-full bg-white/10"><span className="block h-full rounded-full bg-accent" style={{ width: `${(v / top) * 100}%` }} /></span>
                    </li>
                  ))}
                </ul>
                <Link href="/order?variant=custom" className="btn press mt-8 h-12 w-full sm:w-auto sm:self-start sm:px-8">Personalize yours</Link>
              </div>
            </div>
          </Batch>
          <p className="mt-6 text-center text-sm text-muted sm:mt-8">
            Cash on delivery only · Up to {limit} magnets per student per day · More than that? <a href={`tel:+${PHONE.whatsapp}`} className="font-semibold text-link hover:underline">{PHONE.display}</a>
          </p>
        </section>

        {/* How it works */}
        <section className="border-t border-line bg-surface py-20 sm:py-32">
          <div className={wrap}>
            <h2 className={`text-[clamp(2rem,6vw,4rem)] leading-[1.04] ${bigH}`}>Three steps. That&apos;s it.</h2>
            <Batch>
              <ol className="mt-10 grid gap-10 sm:mt-14 md:grid-cols-3 md:gap-8">
                {STEPS.map(([title, text], n) => (
                  <li key={title} data-b>
                    <span aria-hidden="true" className="block text-[5.5rem] leading-none font-bold tracking-[-0.04em] text-accent-deep [-webkit-text-stroke:0]">{n + 1}</span>
                    <h3 className="mt-2 text-2xl font-bold tracking-[-0.01em]">{title}</h3>
                    <p className="mt-2 max-w-[30ch] text-lg text-muted">{text}</p>
                  </li>
                ))}
              </ol>
            </Batch>
            <Link href="/faq" className={`${textLink} mt-10`}>Read the FAQ <Chevron /></Link>
          </div>
        </section>

        {/* Close */}
        <section className="relative overflow-hidden bg-[linear-gradient(160deg,#4b2fd6,#1a1340_75%)] px-4 py-24 text-center text-white sm:py-36">
          {closeStickers.map((s, n) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              key={s.src}
              src={s.src}
              alt=""
              aria-hidden="true"
              loading="lazy"
              draggable={false}
              className={
                n === 0
                  ? "absolute -left-4 top-8 hidden w-32 -rotate-[9deg] drop-shadow-[0_18px_24px_rgba(0,0,0,0.45)] md:block lg:left-16 lg:top-8 lg:w-52"
                  : "absolute -right-4 bottom-8 hidden w-32 rotate-[8deg] drop-shadow-[0_18px_24px_rgba(0,0,0,0.45)] md:block lg:bottom-8 lg:right-16 lg:w-52"
              }
            />
          ))}
          <div className="relative">
          <h2 className={`mx-auto max-w-[14ch] text-[clamp(2.4rem,8vw,5.5rem)] leading-[1.02] ${bigH}`}>Give your corner a glow-up.</h2>
          <div className="mt-9 flex flex-col items-center justify-center gap-1 sm:flex-row sm:gap-6">
            <Link href="/shop" className="btn press h-12 px-8 text-lg">Shop designs</Link>
            <Link href="/order?variant=custom" className="inline-flex min-h-11 items-center gap-1 text-lg font-bold text-accent hover:underline">Personalize yours <Chevron /></Link>
          </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
