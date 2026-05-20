export function classNames(...values) {
  return values.filter(Boolean).join(" ");
}

export function calculateDiscount(oldPrice, price) {
  if (!oldPrice || oldPrice <= price) return 0;
  return Math.round(((oldPrice - price) / oldPrice) * 100);
}
