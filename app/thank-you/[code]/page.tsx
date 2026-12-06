import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { OrderPlaced } from "@/components/OrderPlaced";
import { named } from "@/lib/images";
import { supabaseAdmin } from "@/lib/supabase";

export const metadata: Metadata = { title: "Thank you: StickNstay", robots: { index: false } };

const CODE_PATTERN = /^SNS-[A-F0-9]{8}$/;

export default async function ThankYouPage({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  if (!CODE_PATTERN.test(code)) notFound();

  // Only non-personal fields are read: the unguessable code is the only "key" here. size_label exists only after
  // supabase/personalization.sql has been run, so retry without it if the column is missing.
  const db = supabaseAdmin();
  type Row = { code: string; variant: string; qty: number; total: number; size_label?: string | null };
  let { data: order, error } = await db.from("orders").select("code, variant, qty, total, size_label").eq("code", code).maybeSingle<Row>();
  if (error?.code === "42703") {
    ({ data: order, error } = await db.from("orders").select("code, variant, qty, total").eq("code", code).maybeSingle<Row>());
  }
  // A read failure is not "order not found": show the error page, not a misleading 404.
  if (error) throw new Error(`Could not load order: ${error.message}`);
  if (!order) notFound();

  return (
    <main className="flex flex-1 items-center justify-center">
      <OrderPlaced code={order.code} variant={order.variant} qty={order.qty} total={order.total} size={order.size_label} image={named("shared", "order-placed")?.src} />
    </main>
  );
}
