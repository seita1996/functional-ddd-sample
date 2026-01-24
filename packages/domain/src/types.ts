import * as Schema from "@effect/schema/Schema";

export const OrderId = Schema.String.pipe(Schema.nonEmptyString());
export type OrderId = Schema.Schema.Type<typeof OrderId>;

export const ProductCode = Schema.String.pipe(
  Schema.pattern(/^(W\d{4}|G\d{3})$/),
);
export type ProductCode = Schema.Schema.Type<typeof ProductCode>;

export const UnitQuantity = Schema.Struct({
  type: Schema.Literal("Unit"),
  value: Schema.Int.pipe(Schema.between(1, 1000)),
});
export type UnitQuantity = Schema.Schema.Type<typeof UnitQuantity>;

export const KilogramQuantity = Schema.Struct({
  type: Schema.Literal("Kilogram"),
  value: Schema.Number.pipe(Schema.between(0.05, 100.0)),
});
export type KilogramQuantity = Schema.Schema.Type<typeof KilogramQuantity>;

export const OrderQuantity = Schema.Union(UnitQuantity, KilogramQuantity);
export type OrderQuantity = Schema.Schema.Type<typeof OrderQuantity>;

export const Price = Schema.Number.pipe(Schema.between(0, 1000));
export type Price = Schema.Schema.Type<typeof Price>;

export const EmailAddress = Schema.String.pipe(
  Schema.pattern(/^[^\s@]+@[^\s@]+\.[^\s@]+$/),
);
export type EmailAddress = Schema.Schema.Type<typeof EmailAddress>;

export const Address = Schema.Struct({
  line1: Schema.String.pipe(Schema.nonEmptyString()),
  line2: Schema.optional(Schema.String),
  city: Schema.String.pipe(Schema.nonEmptyString()),
  postalCode: Schema.String.pipe(Schema.nonEmptyString()),
});
export type Address = Schema.Schema.Type<typeof Address>;
