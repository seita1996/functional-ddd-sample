import { Context, Effect } from "effect";
import type { Address, Price, ProductCode } from "./types";
import type {
  RemoteServiceError,
  PricingError,
  ValidationError,
} from "./errors";

export type CheckAddressExistsService<R = never> = {
  check: (address: Address) => Effect.Effect<boolean, RemoteServiceError, R>;
};

export class CheckAddressExists extends Context.Tag("CheckAddressExists")<
  CheckAddressExists,
  CheckAddressExistsService
>() {}

export type CheckProductCodeExistsService<R = never> = {
  check: (
    productCode: ProductCode,
  ) => Effect.Effect<boolean, RemoteServiceError, R>;
};

export class CheckProductCodeExists extends Context.Tag(
  "CheckProductCodeExists",
)<CheckProductCodeExists, CheckProductCodeExistsService>() {}

export type GetProductPriceService<R = never> = {
  get: (
    productCode: ProductCode,
  ) => Effect.Effect<Price, PricingError | RemoteServiceError, R>;
};

export class GetProductPrice extends Context.Tag("GetProductPrice")<
  GetProductPrice,
  GetProductPriceService
>() {}

export type CreateAcknowledgmentLetterService<R = never> = {
  create: (orderId: string) => Effect.Effect<string, RemoteServiceError, R>;
};

export class CreateAcknowledgmentLetter extends Context.Tag(
  "CreateAcknowledgmentLetter",
)<CreateAcknowledgmentLetter, CreateAcknowledgmentLetterService>() {}

export type DomainDependencies =
  | CheckAddressExists
  | CheckProductCodeExists
  | GetProductPrice
  | CreateAcknowledgmentLetter;

export type ValidationDependencies =
  | CheckAddressExists
  | CheckProductCodeExists;
export type PricingDependencies = GetProductPrice;
