/**
 * Validates an Indian 10-digit mobile number (starts with 6, 7, 8, or 9).
 * Accepts optional +91, 91, or 0 prefix and spaces/hyphens.
 */
export function normalizeIndianMobile(input: string): string | null {
  const digits = input.replace(/[\s\-()]/g, "");
  const match = digits.match(/^(?:\+91|91|0)?([6-9]\d{9})$/);
  return match ? match[1] : null;
}

export function isValidIndianMobile(input: string): boolean {
  return normalizeIndianMobile(input) !== null;
}

export function formatINR(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatLakh(amount: number): string {
  const lakhs = amount / 100000;
  return `₹${lakhs.toFixed(2)} Lakh*`;
}

export function calculateEMI(
  principal: number,
  annualRatePercent: number,
  tenureMonths: number
): {
  emi: number;
  totalInterest: number;
  totalPayable: number;
} {
  if (principal <= 0 || tenureMonths <= 0) {
    return { emi: 0, totalInterest: 0, totalPayable: 0 };
  }
  if (annualRatePercent <= 0) {
    const emi = Math.round(principal / tenureMonths);
    return { emi, totalInterest: 0, totalPayable: principal };
  }
  const monthlyRate = annualRatePercent / 12 / 100;
  const factor = Math.pow(1 + monthlyRate, tenureMonths);
  const emi = Math.round((principal * monthlyRate * factor) / (factor - 1));
  const totalPayable = emi * tenureMonths;
  const totalInterest = Math.max(0, totalPayable - principal);
  return { emi, totalInterest, totalPayable };
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export const ENQUIRY_CITIES = ["Anantapur", "Hindupur", "Guntakal"] as const;

export function todayISODate(): string {
  return new Date().toISOString().slice(0, 10);
}
