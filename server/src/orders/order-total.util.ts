export interface PricedItem {
  price: string | number;
  quantity: number;
}

export function calcTotal(services: PricedItem[], parts: PricedItem[]): string {
  const kopecks = [...services, ...parts].reduce(
    (sum, item) => sum + Math.round(Number(item.price) * 100) * item.quantity,
    0,
  );
  return (kopecks / 100).toFixed(2);
}
