import Link from "next/link";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/format";

type Variant = "primary" | "secondary" | "inverse" | "ghost" | "whatsapp" | "link" | "danger";
type Size = "sm" | "md" | "lg" | "icon";

const base =
  "inline-flex items-center justify-center gap-2 rounded-md font-semibold transition-colors duration-150 ease-[var(--ease-brand)] disabled:pointer-events-none disabled:opacity-50 select-none whitespace-nowrap";
const variants: Record<Variant, string> = {
  // Angled-cut HUD buttons (globals.css .btn-cut): fill and edge are drawn on pseudo-elements.
  primary: "btn-cut btn-primary transition-[color,box-shadow]",
  secondary: "btn-cut btn-secondary transition-[color,box-shadow]",
  inverse: "btn-cut btn-inverse transition-[color,box-shadow]",
  ghost: "text-ink hover:bg-sunken",
  whatsapp: "bg-whatsapp text-white hover:brightness-95",
  link: "text-brand underline-offset-4 hover:underline px-0",
  danger: "bg-danger text-white hover:brightness-95",
};
const sizes: Record<Size, string> = {
  sm: "h-9 px-3 text-sm",
  md: "h-11 px-5 text-[0.9375rem]",
  lg: "h-13 px-7 text-base",
  icon: "size-10",
};
/* Solid and outlined buttons speak in the tech face: Orbitron 600 caps, 0.75–0.875rem (never under 12px). */
const techSizes: Record<Size, string> = {
  sm: "h-9 px-3.5 text-[0.75rem]",
  md: "h-11 px-5 text-[0.8125rem]",
  lg: "h-13 px-7 text-[0.875rem]",
  icon: "size-10",
};
const TECH: Variant[] = ["primary", "secondary", "inverse", "whatsapp", "danger"];

export type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant;
  size?: Size;
  loading?: boolean;
  href?: string;
  external?: boolean;
};

export function buttonClass(variant: Variant = "primary", size: Size = "md", className?: string) {
  const tech = TECH.includes(variant);
  return cn(base, variants[variant], variant === "link" ? "h-auto" : (tech ? techSizes : sizes)[size], tech && "label-tech", className);
}

export function Button({ variant = "primary", size = "md", loading, href, external, className, children, ...rest }: ButtonProps) {
  const cls = buttonClass(variant, size, className);
  if (href) {
    return external ? (
      <a href={href} target="_blank" rel="noopener noreferrer" className={cls}>{children}</a>
    ) : (
      <Link href={href} className={cls}>{children}</Link>
    );
  }
  return (
    <button className={cls} disabled={loading || rest.disabled} aria-busy={loading || undefined} {...rest}>
      {loading && <Loader2 className="size-4 animate-spin" aria-hidden />}
      {children}
    </button>
  );
}
