// utils/getCurrencySymbol.ts
export function getCurrencySymbol(code: string): string {
  const map: Record<string, string> = {
    USD: "$",
    EUR: "€",
    GBP: "£",
    KSH: "KSh",
    NGN: "₦",  // Nigerian Naira symbol
    GHS: "GH₵",
    ZAR: "R",
    INR: "₹",
    JPY: "¥",
    CNY: "¥",
  };

  return map[code.toUpperCase()] || code.toUpperCase(); // fallback to code
}