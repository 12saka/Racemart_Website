export function calculateCartTotals(items) {
  const subtotal = items.reduce((total, item) => total + item.price * item.quantity, 0);
  const delivery = subtotal > 10000 || subtotal === 0 ? 0 : 350;
  const serviceFee = subtotal > 0 ? 99 : 0;

  return {
    subtotal,
    delivery,
    serviceFee,
    total: subtotal + delivery + serviceFee,
    count: items.reduce((total, item) => total + item.quantity, 0)
  };
}
