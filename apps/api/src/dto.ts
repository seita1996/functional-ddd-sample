import * as Schema from "@effect/schema/Schema";
import {
  Address,
  EmailAddress,
  OrderId,
  OrderQuantity,
  Price,
  type PricedOrder,
  type PricedOrderLine,
  ProductCode,
  ValidationError,
} from "@functional-ddd/domain";
import type {
  Order as PrismaOrder,
  OrderLine as PrismaOrderLine,
} from "@prisma/client";
import { Effect } from "effect";

const decodeWith = <S extends Schema.Schema.Any>(
  schema: S,
  input: unknown,
  label: string,
) =>
  Schema.decodeUnknown(schema)(input).pipe(
    Effect.mapError(
      (error) =>
        new ValidationError({
          message: `${label} is invalid: ${String(error)}`,
        }),
    ),
  ) as Effect.Effect<Schema.Schema.Type<S>, ValidationError>;

export const toDomain = (order: PrismaOrder & { lines: PrismaOrderLine[] }) =>
  Effect.gen(function* (_) {
    const orderId = yield* _(decodeWith(OrderId, order.id, "orderId"));
    const customerEmail = yield* _(
      decodeWith(EmailAddress, order.customerEmail, "customerEmail"),
    );
    const shippingAddress = yield* _(
      decodeWith(
        Address,
        {
          line1: order.shippingAddressLine1,
          line2: order.shippingAddressLine2 ?? undefined,
          city: order.shippingAddressCity,
          postalCode: order.shippingAddressPostalCode,
        },
        "shippingAddress",
      ),
    );
    const billingAddress = yield* _(
      decodeWith(
        Address,
        {
          line1: order.billingAddressLine1,
          line2: order.billingAddressLine2 ?? undefined,
          city: order.billingAddressCity,
          postalCode: order.billingAddressPostalCode,
        },
        "billingAddress",
      ),
    );
    const amountToBill = yield* _(
      decodeWith(Price, order.amountToBill, "amountToBill"),
    );

    const lines = yield* _(
      Effect.forEach(order.lines, (line) =>
        Effect.gen(function* (_line) {
          const productCode = yield* _line(
            decodeWith(ProductCode, line.productCode, "productCode"),
          );
          const quantity = yield* _line(
            decodeWith(
              OrderQuantity,
              {
                type: line.quantityType,
                value: line.quantityValue,
              },
              "quantity",
            ),
          );
          const linePrice = yield* _line(
            decodeWith(Price, line.linePrice, "linePrice"),
          );
          const pricedLine: PricedOrderLine = {
            productCode,
            quantity,
            linePrice,
          };
          return pricedLine;
        }),
      ),
    );

    const pricedOrder: PricedOrder = {
      orderId,
      customerEmail,
      shippingAddress,
      billingAddress,
      lines,
      amountToBill,
    };

    return pricedOrder;
  });

export const fromDomain = (order: PricedOrder) => ({
  id: order.orderId,
  customerEmail: order.customerEmail,
  shippingAddressLine1: order.shippingAddress.line1,
  shippingAddressLine2: order.shippingAddress.line2 ?? null,
  shippingAddressCity: order.shippingAddress.city,
  shippingAddressPostalCode: order.shippingAddress.postalCode,
  billingAddressLine1: order.billingAddress.line1,
  billingAddressLine2: order.billingAddress.line2 ?? null,
  billingAddressCity: order.billingAddress.city,
  billingAddressPostalCode: order.billingAddress.postalCode,
  amountToBill: order.amountToBill,
  lines: {
    create: order.lines.map((line) => ({
      productCode: line.productCode,
      quantityType: line.quantity.type,
      quantityValue: line.quantity.value,
      linePrice: line.linePrice,
    })),
  },
});
