import "server-only";
import { cache } from "react";
import { DEFAULT_DAILY_LIMIT, DEFAULT_PRICES, parseDailyLimit, parsePrices, type Prices } from "./rules";
import { SIZE_PRESETS } from "./sizes";
import { supabaseAdmin } from "./supabase";

const KEYS = ["price_basic", "price_custom", ...SIZE_PRESETS.map((s) => `price_custom_${s.key}`), "daily_limit"];

/** One read of the `settings` table per request, shared by the layout and the page (React cache). */
const readSettings = cache(async (): Promise<{ prices: Prices; limit: number }> => {
  const { data, error } = await supabaseAdmin().from("settings").select("key, value").in("key", KEYS);
  if (error) {
    // Showing defaults beats a broken page, but they can differ from what is charged, so log loudly.
    console.error("Could not load settings, showing defaults", error);
    return { prices: DEFAULT_PRICES, limit: DEFAULT_DAILY_LIMIT };
  }
  return { prices: parsePrices(data), limit: parseDailyLimit(data) };
});

/** Live prices, the same values the order functions charge. */
export const getPrices = async (): Promise<Prices> => (await readSettings()).prices;

/** Live per-student daily limit (magnets per BSP per day), editable in Admin > Settings. */
export const getDailyLimit = async (): Promise<number> => (await readSettings()).limit;
