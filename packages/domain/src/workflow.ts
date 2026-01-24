import * as Schema from "@effect/schema/Schema";
import { Effect } from "effect";
import { PricingError, RemoteServiceError, ValidationError } from "./errors";
import type {
  PricedOrder,
  PricedOrderLine,
  UnvalidatedOrder,
  UnvalidatedOrderLine,
  ValidatedOrder,
  ValidatedOrderLine,
} from "./order";
import {
  CheckAddressExists,
  CheckProductCodeExists,
  CreateAcknowledgmentLetter,
  GetProductPrice,
} from "./services";
import {
  Address,
  EmailAddress,
  OrderId,
  OrderQuantity,
  Price,
  ProductCode,
} from "./types";

export type OrderPlaced = {
  type: "OrderPlaced";
  orderId: OrderId;
  amount: Price;
};

export type BillableOrderPlaced = {
  type: "BillableOrderPlaced";
  orderId: OrderId;
  amount: Price;
};

export type AcknowledgmentSent = {
  type: "AcknowledgmentSent";
  orderId: OrderId;
  email: EmailAddress;
  letter: string;
};

export type DomainEvent =
  | OrderPlaced
  | BillableOrderPlaced
  | AcknowledgmentSent;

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

const decodePrice = (value: number, label: string) =>
  Schema.decodeUnknown(Price)(value).pipe(
    Effect.mapError(
      (error) =>
        new PricingError({
          message: `${label} is invalid: ${String(error)}`,
        }),
    ),
  );

const validateAddress = (
  input: UnvalidatedOrder["shippingAddress"],
  label: string,
) =>
  Effect.gen(function* (_) {
    const address = yield* _(decodeWith(Address, input, label));
    const exists = yield* _(
      Effect.flatMap(CheckAddressExists, (service) => service.check(address)),
    );
    if (!exists) {
      return yield* _(
        Effect.fail(
          new ValidationError({ message: `${label} does not exist` }),
        ),
      );
    }
    return address;
  });

const validateProductCode = (input: string) =>
  Effect.gen(function* (_) {
    const productCode = yield* _(decodeWith(ProductCode, input, "productCode"));
    const exists = yield* _(
      Effect.flatMap(CheckProductCodeExists, (service) =>
        service.check(productCode),
      ),
    );
    if (!exists) {
      return yield* _(
        Effect.fail(
          new ValidationError({ message: `productCode not found: ${input}` }),
        ),
      );
    }
    return productCode;
  });

const validateOrderLine = (line: UnvalidatedOrderLine) =>
  Effect.gen(function* (_) {
    const productCode = yield* _(validateProductCode(line.productCode));
    const quantity = yield* _(
      decodeWith(OrderQuantity, line.quantity, "quantity"),
    );
    const validatedLine: ValidatedOrderLine = {
      productCode,
      quantity,
    };
    return validatedLine;
  });

export const validateOrder = (order: UnvalidatedOrder) =>
  Effect.gen(function* (_) {
    const orderId = yield* _(decodeWith(OrderId, order.orderId, "orderId"));
    const customerEmail = yield* _(
      decodeWith(EmailAddress, order.customerEmail, "customerEmail"),
    );
    const shippingAddress = yield* _(
      validateAddress(order.shippingAddress, "shippingAddress"),
    );
    const billingAddress = yield* _(
      validateAddress(order.billingAddress, "billingAddress"),
    );
    if (order.lines.length === 0) {
      return yield* _(
        Effect.fail(
          new ValidationError({ message: "order lines cannot be empty" }),
        ),
      );
    }
    const lines = yield* _(Effect.forEach(order.lines, validateOrderLine));

    const validated: ValidatedOrder = {
      orderId,
      customerEmail,
      shippingAddress,
      billingAddress,
      lines,
    };
    return validated;
  });

const quantityValue = (quantity: ValidatedOrderLine["quantity"]) =>
  quantity.value;

export const priceOrder = (order: ValidatedOrder) =>
  Effect.gen(function* (_) {
    const pricedLines = yield* _(
      Effect.forEach(order.lines, (line) =>
        Effect.gen(function* (_line) {
          const unitPrice = yield* _line(
            Effect.flatMap(GetProductPrice, (service) =>
              service.get(line.productCode),
            ),
          );
          const linePriceValue = unitPrice * quantityValue(line.quantity);
          const linePrice = yield* _line(
            decodePrice(linePriceValue, "linePrice"),
          );
          const pricedLine: PricedOrderLine = {
            productCode: line.productCode,
            quantity: line.quantity,
            linePrice,
          };
          return pricedLine;
        }),
      ),
    );

    const totalValue = pricedLines.reduce(
      (total, line) => total + line.linePrice,
      0,
    );
    const amountToBill = yield* _(decodePrice(totalValue, "amountToBill"));

    const pricedOrder: PricedOrder = {
      orderId: order.orderId,
      customerEmail: order.customerEmail,
      shippingAddress: order.shippingAddress,
      billingAddress: order.billingAddress,
      lines: pricedLines,
      amountToBill,
    };
    return pricedOrder;
  });

export const acknowledgeOrder = (order: PricedOrder) =>
  Effect.gen(function* (_) {
    const letter = yield* _(
      Effect.flatMap(CreateAcknowledgmentLetter, (service) =>
        service.create(order.orderId),
      ),
    );
    const acknowledgment: AcknowledgmentSent = {
      type: "AcknowledgmentSent",
      orderId: order.orderId,
      email: order.customerEmail,
      letter,
    };
    return acknowledgment;
  });

export const createEvents = (
  order: PricedOrder,
  acknowledgment: AcknowledgmentSent,
): ReadonlyArray<DomainEvent> => {
  const orderPlaced: OrderPlaced = {
    type: "OrderPlaced",
    orderId: order.orderId,
    amount: order.amountToBill,
  };

  const events: DomainEvent[] = [orderPlaced, acknowledgment];
  if (order.amountToBill > 0) {
    events.push({
      type: "BillableOrderPlaced",
      orderId: order.orderId,
      amount: order.amountToBill,
    });
  }

  return events;
};

export const placeOrder = (order: UnvalidatedOrder) =>
  Effect.gen(function* (_) {
    const validated = yield* _(validateOrder(order));
    const priced = yield* _(priceOrder(validated));
    const acknowledgment = yield* _(acknowledgeOrder(priced));
    const events = createEvents(priced, acknowledgment);

    return {
      pricedOrder: priced,
      acknowledgment,
      events,
    };
  }).pipe(
    Effect.mapError((error) => {
      if (
        error instanceof ValidationError ||
        error instanceof PricingError ||
        error instanceof RemoteServiceError
      ) {
        return error;
      }
      return new RemoteServiceError({
        message: `unexpected error: ${String(error)}`,
      });
    }),
  );
