import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { requireStudent } from "@/lib/session";
import { getPrices } from "@/lib/settings";
import { OrderForm } from "./OrderForm";

export const metadata: Metadata = { title: "Personalize: StickNstay" };

type Props = { searchParams: Promise<{ variant?: string }> };

export default async function OrderPage({ searchParams }: Props) {
  // /order is only for Personalization (your own photo, in a size you choose). Ready-made designs go through the shop and cart.
  const { variant } = await searchParams;
  if (variant === "basic") redirect("/shop");
  const student = await requireStudent("/order?variant=custom");
  const prices = await getPrices();
  return (
    <>
      <SiteHeader />
      <main className="mx-auto w-full max-w-xl px-5 py-12">
        <h1 className="headline">Personalize your magnet.</h1>
        <p className="mt-3 text-muted">Upload your photo, pick a size and see the price change. IBS Mumbai students only. You pay cash on delivery.</p>
        <OrderForm student={student} prices={prices} />
      </main>
      <SiteFooter />
    </>
  );
}
