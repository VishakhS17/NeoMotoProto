"use client";
import { useState } from "react";

/**
 * The access-code field in the tech face, with a blinking block caret drawn after the typed
 * text (the native caret is hidden). Under reduced motion the caret stays solid. The value is
 * only ever what the visitor types; the real code is never in the page.
 */
export function AccessCodeInput() {
  const [value, setValue] = useState("");
  const [focused, setFocused] = useState(false);
  const long = value.length > 22;
  return (
    <div className="relative">
      <span aria-hidden className="tech pointer-events-none absolute inset-y-0 left-3 flex items-center text-[0.875rem] font-semibold text-brand-signal">&gt;</span>
      <input
        id="code"
        name="code"
        required
        autoComplete="off"
        autoCapitalize="off"
        spellCheck={false}
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        className="tech h-12 w-full rounded-none border border-white/30 bg-[#24211c] pl-8 pr-3 text-[0.9375rem] font-semibold tracking-[0.12em] text-white outline-none transition-colors placeholder:text-white/60 focus:border-brand-signal focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-signal"
        style={{ caretColor: long ? undefined : "transparent" }}
        placeholder="ENTER CODE"
      />
      {focused && !long && (
        <span aria-hidden className="tech pointer-events-none absolute inset-y-0 left-8 flex items-center overflow-hidden text-[0.9375rem] font-semibold tracking-[0.12em]">
          <span className="invisible whitespace-pre">{value}</span>
          <span className="hud-caret ml-px inline-block h-[1.1em] w-[0.55em] bg-brand-signal" />
        </span>
      )}
    </div>
  );
}
