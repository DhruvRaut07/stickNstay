"use client";

import { createContext, useContext, type ReactNode } from "react";
import { DEFAULT_DAILY_LIMIT } from "@/lib/rules";

const LimitContext = createContext(DEFAULT_DAILY_LIMIT);

/** Gives client components the live per-student daily limit (set in Admin > Settings). */
export function DailyLimitProvider({ limit, children }: { limit: number; children: ReactNode }) {
  return <LimitContext value={limit}>{children}</LimitContext>;
}

export const useDailyLimit = (): number => useContext(LimitContext);
