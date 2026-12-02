"use client";
import type { Country } from "@/lib/types";
import { STATES, statesForPin } from "@/lib/india";
import { checkPin } from "@/lib/shipping";
import { validPhone } from "@/lib/auth";
import { Field, SelectInput, TextInput } from "@/components/ui/Field";

export type AddressDraft = {
  name: string;
  company: string;
  line1: string;
  line2: string;
  city: string;
  region: string;
  postal: string;
  phone: string;
  taxId: string;
};

export const emptyAddress: AddressDraft = { name: "", company: "", line1: "", line2: "", city: "", region: "", postal: "", phone: "", taxId: "" };

const optionalLabel = (l: string | null) => !!l && /\(optional\)/i.test(l);
const cleanLabel = (l: string) => l.replace(/\s*\(optional\)/i, "");

/** Validates an address for the given country. Returns field errors (empty object when valid). */
export function validateAddress(a: AddressDraft, c: Country): Partial<Record<keyof AddressDraft, string>> {
  const e: Partial<Record<keyof AddressDraft, string>> = {};
  if (a.name.trim().length < 2) e.name = "Enter the recipient's full name.";
  if (a.line1.trim().length < 4) e.line1 = "Enter the house or flat number and street.";
  if (a.city.trim().length < 2) e.city = "Enter the city.";
  if (c.code === "IN") {
    const pin = checkPin(a.postal.trim());
    if (!pin.ok) e.postal = pin.reason;
    if (!a.region) e.region = "Choose a state.";
    else if (pin.ok) {
      const states = statesForPin(a.postal);
      if (states.length && !states.includes(a.region)) e.postal = `PIN ${a.postal} belongs to ${states.join(" or ")}, not ${a.region}. Check the PIN or the state.`;
    }
    if (!validPhone(a.phone)) e.phone = "Enter a 10-digit Indian mobile number.";
    if (a.taxId && !/^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/.test(a.taxId.trim().toUpperCase())) e.taxId = "A GSTIN has 15 characters, like 29ABCDE1234F1Z5.";
  } else {
    const optional = optionalLabel(c.postalLabel);
    if (!(optional && !a.postal.trim()) && !new RegExp(c.postalPattern).test(a.postal.trim())) e.postal = `Enter a valid ${cleanLabel(c.postalLabel)}.`;
    if (c.regionLabel && !optionalLabel(c.regionLabel) && !a.region.trim()) e.region = `Enter the ${cleanLabel(c.regionLabel).toLowerCase()}.`;
    if (a.phone.replace(/\D/g, "").length < 6) e.phone = "Enter a phone number the courier can call.";
  }
  return e;
}

/** I1 country-specific address form: labels, postcode rules, region and tax ID follow data/countries.json. */
export function AddressForm({
  country,
  countries,
  onCountry,
  value,
  onChange,
  errors,
}: {
  country: Country;
  countries: Country[];
  onCountry: (code: string) => void;
  value: AddressDraft;
  onChange: (next: AddressDraft) => void;
  errors: Partial<Record<keyof AddressDraft, string>>;
}) {
  const a = value;
  const set = (k: keyof AddressDraft, v: string) => onChange({ ...a, [k]: v });
  const india = country.code === "IN";
  const pinStates = india && /^\d{6}$/.test(a.postal) ? statesForPin(a.postal) : [];

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <Field id="ad-country" label="Country" className="sm:col-span-2" hint={india ? undefined : "International orders ship by zone rate. Import duties are paid on delivery."}>
        <SelectInput id="ad-country" value={country.code} onChange={(e) => onCountry(e.target.value)} autoComplete="country">
          {countries.map((c) => <option key={c.code} value={c.code}>{c.name}</option>)}
        </SelectInput>
      </Field>
      <Field id="ad-name" label="Full name" error={errors.name}>
        <TextInput id="ad-name" value={a.name} onChange={(e) => set("name", e.target.value)} autoComplete="name" invalid={!!errors.name} />
      </Field>
      <Field id="ad-company" label="Company" optional>
        <TextInput id="ad-company" value={a.company} onChange={(e) => set("company", e.target.value)} autoComplete="organization" />
      </Field>
      <Field id="ad-line1" label={india ? "Flat, house no., building, street" : "Address line 1"} error={errors.line1} className="sm:col-span-2">
        <TextInput id="ad-line1" value={a.line1} onChange={(e) => set("line1", e.target.value)} autoComplete="address-line1" invalid={!!errors.line1} />
      </Field>
      <Field id="ad-line2" label={india ? "Area, locality, landmark" : "Address line 2"} optional className="sm:col-span-2">
        <TextInput id="ad-line2" value={a.line2} onChange={(e) => set("line2", e.target.value)} autoComplete="address-line2" />
      </Field>
      <Field
        id="ad-postal"
        label={cleanLabel(country.postalLabel)}
        optional={optionalLabel(country.postalLabel)}
        error={errors.postal}
        hint={india ? (pinStates.length ? `${a.postal} · ${pinStates.join(" / ")}` : "6 digits. Try 560038 (Bengaluru) or 400001 (Mumbai).") : undefined}
      >
        <TextInput
          id="ad-postal"
          value={a.postal}
          inputMode={india ? "numeric" : "text"}
          autoComplete="postal-code"
          className="nums"
          invalid={!!errors.postal}
          onChange={(e) => {
            const v = india ? e.target.value.replace(/\D/g, "").slice(0, 6) : e.target.value.toUpperCase().slice(0, 10);
            // Fill the state from the PIN when it's unambiguous.
            const st = india && v.length === 6 ? statesForPin(v) : [];
            onChange({ ...a, postal: v, region: india && st.length === 1 && !a.region ? st[0] : a.region });
          }}
        />
      </Field>
      <Field id="ad-city" label={india ? "City / town" : "City"} error={errors.city}>
        <TextInput id="ad-city" value={a.city} onChange={(e) => set("city", e.target.value)} autoComplete="address-level2" invalid={!!errors.city} />
      </Field>
      {india ? (
        <Field id="ad-region" label="State" error={errors.region}>
          <SelectInput id="ad-region" value={a.region} onChange={(e) => set("region", e.target.value)} autoComplete="address-level1" invalid={!!errors.region}>
            <option value="">Choose a state</option>
            {STATES.map((s) => <option key={s.code} value={s.name}>{s.name}</option>)}
          </SelectInput>
        </Field>
      ) : country.regionLabel ? (
        <Field id="ad-region" label={cleanLabel(country.regionLabel)} optional={optionalLabel(country.regionLabel)} error={errors.region}>
          <TextInput id="ad-region" value={a.region} onChange={(e) => set("region", e.target.value)} autoComplete="address-level1" invalid={!!errors.region} />
        </Field>
      ) : null}
      <Field id="ad-phone" label="Phone" error={errors.phone} hint="For the courier only.">
        <div className="flex">
          <span className="nums inline-flex h-11 items-center rounded-l-md border border-r-0 border-line-strong bg-sunken px-3 text-sm text-ink-2">{country.phoneCode}</span>
          <TextInput id="ad-phone" value={a.phone} onChange={(e) => set("phone", e.target.value.replace(/[^\d ]/g, "").slice(0, 14))} inputMode="tel" autoComplete="tel-national" className="nums rounded-l-none" invalid={!!errors.phone} />
        </div>
      </Field>
      {country.taxIdLabel && (
        <Field id="ad-tax" label={cleanLabel(country.taxIdLabel)} optional error={errors.taxId} hint={india ? "Add it to claim input tax credit on the GST invoice." : undefined}>
          <TextInput id="ad-tax" value={a.taxId} onChange={(e) => set("taxId", e.target.value.toUpperCase().slice(0, 15))} className="nums uppercase" invalid={!!errors.taxId} />
        </Field>
      )}
    </div>
  );
}
