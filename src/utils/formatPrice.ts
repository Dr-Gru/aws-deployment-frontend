// utils/formatPrice.ts
import { getCurrencySymbol } from "./getCurrencySymbol";
import { getSystemCurrency } from "./getSystemCurrency";

/**
 * Formats a number as currency based on the system currency (KES)
 * @param amount - The number to format
 * @returns Formatted string with currency symbol
 */
export function formatPrice(amount: number): string {
  // Use KES as system currency
  const currencyCode = "KES"; 
  const symbol = getCurrencySymbol(currencyCode);

  // Format with commas and 2 decimals
  const formattedNumber = amount.toLocaleString("en-KE", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

  return `${symbol} ${formattedNumber}`;
}
