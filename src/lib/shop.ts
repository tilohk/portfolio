import { sortByDate } from "./dates";

interface Shop {
  price: number;
  checkout?: string;
}

/** Projects that are for sale, newest first. */
export function forSale<T extends { date: string; shop?: Shop }>(
  projects: readonly T[],
): (T & { shop: Shop })[] {
  return sortByDate(projects).filter(
    (p): p is T & { shop: Shop } => p.shop !== undefined,
  );
}

/** 15 → "€15", 9.5 → "€9.50" */
export function formatPrice(euros: number): string {
  return new Intl.NumberFormat("en-GB", {
    style: "currency",
    currency: "EUR",
    minimumFractionDigits: Number.isInteger(euros) ? 0 : 2,
  }).format(euros);
}
