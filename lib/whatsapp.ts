// wa.me deep links (A2). Click-to-chat only; no WhatsApp Business API (excluded by the SOW).
export function waLink(number: string, text: string): string {
  const digits = number.replace(/\D/g, "");
  return `https://wa.me/${digits}?text=${encodeURIComponent(text)}`;
}
