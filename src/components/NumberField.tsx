"use client";

import { useState, type InputHTMLAttributes } from "react";

type Props = Omit<InputHTMLAttributes<HTMLInputElement>, "type" | "value" | "onChange"> & {
  /** Undefined shows an empty box, with the placeholder standing in. */
  value: number | undefined;
  /** Called with undefined only when `allowEmpty` is set and the box is cleared. */
  onValue: (n: number | undefined) => void;
  allowEmpty?: boolean;
};

/**
 * A number box that can be emptied while typing.
 *
 * Filling the box back in the moment it went blank meant that clearing 85 to
 * type 95 produced 8595. What is typed stays exactly as typed, only a number
 * that makes sense is passed on, and leaving the box blank puts the last back.
 */
export function NumberField({ value, onValue, allowEmpty = false, onBlur, ...rest }: Props) {
  const [typed, setTyped] = useState<string | null>(null);
  const min = rest.min === undefined ? -Infinity : Number(rest.min);

  return (
    <input
      {...rest}
      type="number"
      value={typed ?? value ?? ""}
      onChange={(e) => {
        const text = e.target.value;
        setTyped(text);
        if (text.trim() === "") {
          if (allowEmpty && !e.target.validity.badInput) onValue(undefined);
          return;
        }
        const n = Number(text);
        if (Number.isFinite(n) && n >= min) onValue(n);
      }}
      onBlur={(e) => {
        setTyped(null);
        onBlur?.(e);
      }}
    />
  );
}
