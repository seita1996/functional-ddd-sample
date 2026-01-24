import type {
  Address,
  EmailAddress,
  OrderId,
  OrderQuantity,
  Price,
  ProductCode,
} from "./types";

export type UnvalidatedOrderLine = {
  productCode: string;
  quantity: {
    type: "Unit" | "Kilogram";
    value: number;
  };
};

export type UnvalidatedOrder = {
  orderId: string;
  customerEmail: string;
  shippingAddress: {
    line1: string;
    line2?: string;
    city: string;
    postalCode: string;
  };
  billingAddress: {
    line1: string;
    line2?: string;
    city: string;
    postalCode: string;
  };
  lines: UnvalidatedOrderLine[];
};

export type ValidatedOrderLine = {
  productCode: ProductCode;
  quantity: OrderQuantity;
};

export type ValidatedOrder = {
  orderId: OrderId;
  customerEmail: EmailAddress;
  shippingAddress: Address;
  billingAddress: Address;
  lines: ReadonlyArray<ValidatedOrderLine>;
};

export type PricedOrderLine = {
  productCode: ProductCode;
  quantity: OrderQuantity;
  linePrice: Price;
};

export type PricedOrder = {
  orderId: OrderId;
  customerEmail: EmailAddress;
  shippingAddress: Address;
  billingAddress: Address;
  lines: ReadonlyArray<PricedOrderLine>;
  amountToBill: Price;
};
