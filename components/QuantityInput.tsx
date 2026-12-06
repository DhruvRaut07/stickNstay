"use client";

import { useState } from "react";

type Props = {
  id: string;
  label: string;
  value: number;
  min?: number;
  max: number;
  onChange: (n: number) => void;
  /** When set, the value is also submitted with the surrounding form under this name. */
  name?: string;
};

const clamp = (n: number, min: number, max: number) => Math.min(Math.max(n, min), max);

/**
 * A quantity with minus and plus buttons and a field you can type a number into (a dropdown of hundreds of
 * options would be unusable now that the daily limit is large). Out-of-range numbers snap to the nearest allowed one.
 */
export function QuantityInput({ id, label, value, min = 1, max, onChange, name }: Props) {
  const [text, setText] = useState<string | null>(null); // null = show the real value
  const shown = text ?? String(value);

  function commit(raw: string) {
    const n = Number.parseInt(raw, 10);
    const next = Number.isFinite(n) ? clamp(n, min, max) : value;
    setText(null);
    if (next !== value) onChange(next);
  }

  const step = "grid size-11 place-items-center rounded-full border-2 border-line bg-surface text-xl font-bold transition enabled:hover:bg-accent/50 disabled:opacity-40";
  return (
    <div className="inline-flex items-center gap-2">
      <button type="button" className={step} aria-label={`Decrease ${label}`} disabled={value <= min} onClick={() => onChange(clamp(value - 1, min, max))}>
        −
      </button>
      <input
        id={id}
        aria-label={label}
        inputMode="numeric"
        autoComplete="off"
        value={shown}
        onChange={(e) => {
          const digits = e.target.value.replace(/\D/g, "").slice(0, 4);
          setText(digits);
          const n = Number.parseInt(digits, 10);
          if (Number.isFinite(n) && n >= min && n <= max && n !== value) onChange(n);
        }}
        onBlur={(e) => commit(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            commit(e.currentTarget.value);
          }
        }}
        className="h-11 w-20 rounded-2xl border border-line bg-surface px-2 text-center text-base font-semibold"
      />
      <button type="button" className={step} aria-label={`Increase ${label}`} disabled={value >= max} onClick={() => onChange(clamp(value + 1, min, max))}>
        +
      </button>
      {name && <input type="hidden" name={name} value={value} />}
    </div>
  );
}
