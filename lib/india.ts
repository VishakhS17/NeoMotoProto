// Indian states with GST state codes, and a rough PIN-prefix to state map used to check that a
// PIN code and the chosen state agree. Client-safe. Approximate by design: postal circles cross state lines.

export const STATES: { name: string; code: string }[] = [
  { name: "Andaman and Nicobar Islands", code: "35" },
  { name: "Andhra Pradesh", code: "37" },
  { name: "Arunachal Pradesh", code: "12" },
  { name: "Assam", code: "18" },
  { name: "Bihar", code: "10" },
  { name: "Chandigarh", code: "04" },
  { name: "Chhattisgarh", code: "22" },
  { name: "Dadra and Nagar Haveli and Daman and Diu", code: "26" },
  { name: "Delhi", code: "07" },
  { name: "Goa", code: "30" },
  { name: "Gujarat", code: "24" },
  { name: "Haryana", code: "06" },
  { name: "Himachal Pradesh", code: "02" },
  { name: "Jammu and Kashmir", code: "01" },
  { name: "Jharkhand", code: "20" },
  { name: "Karnataka", code: "29" },
  { name: "Kerala", code: "32" },
  { name: "Ladakh", code: "38" },
  { name: "Lakshadweep", code: "31" },
  { name: "Madhya Pradesh", code: "23" },
  { name: "Maharashtra", code: "27" },
  { name: "Manipur", code: "14" },
  { name: "Meghalaya", code: "17" },
  { name: "Mizoram", code: "15" },
  { name: "Nagaland", code: "13" },
  { name: "Odisha", code: "21" },
  { name: "Puducherry", code: "34" },
  { name: "Punjab", code: "03" },
  { name: "Rajasthan", code: "08" },
  { name: "Sikkim", code: "11" },
  { name: "Tamil Nadu", code: "33" },
  { name: "Telangana", code: "36" },
  { name: "Tripura", code: "16" },
  { name: "Uttar Pradesh", code: "09" },
  { name: "Uttarakhand", code: "05" },
  { name: "West Bengal", code: "19" },
];

const PREFIX: Record<string, string[]> = {
  "11": ["Delhi"],
  "12": ["Haryana"], "13": ["Haryana", "Punjab"],
  "14": ["Punjab"], "15": ["Punjab"], "16": ["Punjab", "Chandigarh", "Haryana"],
  "17": ["Himachal Pradesh"],
  "18": ["Jammu and Kashmir"], "19": ["Jammu and Kashmir", "Ladakh"],
  "20": ["Uttar Pradesh"], "21": ["Uttar Pradesh"], "22": ["Uttar Pradesh"], "23": ["Uttar Pradesh"],
  "24": ["Uttar Pradesh", "Uttarakhand"], "25": ["Uttar Pradesh"], "26": ["Uttarakhand", "Uttar Pradesh"],
  "27": ["Uttar Pradesh"], "28": ["Uttar Pradesh"],
  "30": ["Rajasthan"], "31": ["Rajasthan"], "32": ["Rajasthan"], "33": ["Rajasthan"], "34": ["Rajasthan"],
  "36": ["Gujarat"], "37": ["Gujarat"], "38": ["Gujarat"], "39": ["Gujarat", "Dadra and Nagar Haveli and Daman and Diu"],
  "40": ["Maharashtra", "Goa"], "41": ["Maharashtra"], "42": ["Maharashtra"], "43": ["Maharashtra"], "44": ["Maharashtra"],
  "45": ["Madhya Pradesh"], "46": ["Madhya Pradesh"], "47": ["Madhya Pradesh"], "48": ["Madhya Pradesh"],
  "49": ["Chhattisgarh"],
  "50": ["Telangana"], "51": ["Andhra Pradesh", "Telangana"], "52": ["Andhra Pradesh"], "53": ["Andhra Pradesh"],
  "56": ["Karnataka"], "57": ["Karnataka"], "58": ["Karnataka"], "59": ["Karnataka"],
  "60": ["Tamil Nadu", "Puducherry"], "61": ["Tamil Nadu"], "62": ["Tamil Nadu"], "63": ["Tamil Nadu"], "64": ["Tamil Nadu"],
  "67": ["Kerala"], "68": ["Kerala", "Lakshadweep"], "69": ["Kerala"],
  "70": ["West Bengal"], "71": ["West Bengal"], "72": ["West Bengal"], "73": ["West Bengal", "Sikkim"], "74": ["West Bengal", "Andaman and Nicobar Islands"],
  "75": ["Odisha"], "76": ["Odisha"], "77": ["Odisha"],
  "78": ["Assam"],
  "79": ["Arunachal Pradesh", "Manipur", "Meghalaya", "Mizoram", "Nagaland", "Tripura", "Assam"],
  "80": ["Bihar"], "81": ["Bihar", "Jharkhand"], "82": ["Jharkhand", "Bihar"], "83": ["Jharkhand"], "84": ["Bihar"], "85": ["Bihar"],
};

/** States a PIN code may belong to (empty when unknown). */
export function statesForPin(pin: string): string[] {
  return PREFIX[pin.slice(0, 2)] ?? [];
}

export function stateCode(name: string): string | null {
  return STATES.find((s) => s.name === name)?.code ?? null;
}

/** Indian number words for invoices: 12345 -> "Twelve Thousand Three Hundred Forty Five". */
export function amountInWords(n: number): string {
  const ones = ["", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten", "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen", "Sixteen", "Seventeen", "Eighteen", "Nineteen"];
  const tens = ["", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety"];
  const two = (x: number) => (x < 20 ? ones[x] : `${tens[Math.floor(x / 10)]}${x % 10 ? " " + ones[x % 10] : ""}`);
  const three = (x: number) => {
    const h = Math.floor(x / 100);
    const r = x % 100;
    return [h ? `${ones[h]} Hundred` : "", r ? two(r) : ""].filter(Boolean).join(" ");
  };
  let v = Math.round(n);
  if (v === 0) return "Zero";
  const parts: string[] = [];
  const crore = Math.floor(v / 1e7); v %= 1e7;
  const lakh = Math.floor(v / 1e5); v %= 1e5;
  const thousand = Math.floor(v / 1e3); v %= 1e3;
  if (crore) parts.push(`${three(crore)} Crore`);
  if (lakh) parts.push(`${two(lakh)} Lakh`);
  if (thousand) parts.push(`${two(thousand)} Thousand`);
  if (v) parts.push(three(v));
  return parts.join(" ");
}
