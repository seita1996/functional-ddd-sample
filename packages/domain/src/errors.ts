import { Data } from "effect";

export class ValidationError extends Data.TaggedClass("ValidationError")<{
  message: string;
}> {}

export class PricingError extends Data.TaggedClass("PricingError")<{
  message: string;
}> {}

export class RemoteServiceError extends Data.TaggedClass("RemoteServiceError")<{
  message: string;
}> {}

export type DomainError = ValidationError | PricingError | RemoteServiceError;
