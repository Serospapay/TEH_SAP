/** Дані форми оформлення замовлення (відправка на сервер) */
export interface OrderData {
  customerName: string;
  customerPhone: string;
  customerComment?: string;
  serviceId: string;
}

export type CreateOrderResult =
  | { success: true; orderId: string; orderNumber: string }
  | { success: false; error: string };

/** Мінімальні поля послуги для відображення в CheckoutForm */
export interface CheckoutSelectedService {
  id: string;
  name: string;
  priceUah: number;
  durationMinutes?: number;
}
