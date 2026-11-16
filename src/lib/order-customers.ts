/** Customer details belong to the customers table, referenced by orders.customer_id. */
export type OrderCustomer = { id: string; full_name: string | null; phone: string | null };

export function customerLookup(customers: OrderCustomer[]) {
  return new Map(customers.map(customer => [customer.id, customer]));
}

/** Never silently imply that a missing customer has the literal name "Unknown". */
export function customerLabel(name: string | null | undefined, orderNumber: string) {
  const normalized = name?.trim();
  return normalized || `Customer record unavailable · ${orderNumber}`;
}
