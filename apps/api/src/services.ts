import {
  CheckAddressExists,
  CheckProductCodeExists,
  CreateAcknowledgmentLetter,
  GetProductPrice,
  PricingError,
  RemoteServiceError,
} from "@functional-ddd/domain";
import { Effect, Layer } from "effect";
import { PrismaService } from "./prisma";

const prismaFailure = (action: string, error: unknown) =>
  new RemoteServiceError({
    message: `${action} failed: ${String(error)}`,
  });

export const DomainLayer = Layer.mergeAll(
  Layer.effect(
    CheckAddressExists,
    Effect.map(PrismaService, (prisma) => ({
      check: (address) =>
        Effect.tryPromise({
          try: () =>
            prisma.addressBlocklist.findUnique({
              where: { postalCode: address.postalCode },
            }),
          catch: (error) => prismaFailure("address lookup", error),
        }).pipe(Effect.map((blocked) => blocked == null)),
    })),
  ),
  Layer.effect(
    CheckProductCodeExists,
    Effect.map(PrismaService, (prisma) => ({
      check: (productCode) =>
        Effect.tryPromise({
          try: () =>
            prisma.product.findUnique({
              where: { code: productCode },
            }),
          catch: (error) => prismaFailure("product lookup", error),
        }).pipe(Effect.map((product) => product != null)),
    })),
  ),
  Layer.effect(
    GetProductPrice,
    Effect.map(PrismaService, (prisma) => ({
      get: (productCode) =>
        Effect.tryPromise({
          try: () =>
            prisma.product.findUnique({
              where: { code: productCode },
            }),
          catch: (error) => prismaFailure("price lookup", error),
        }).pipe(
          Effect.flatMap((product) =>
            product
              ? Effect.succeed(product.price)
              : Effect.fail(
                  new PricingError({
                    message: `price not found for ${productCode}`,
                  }),
                ),
          ),
        ),
    })),
  ),
  Layer.succeed(CreateAcknowledgmentLetter, {
    create: (orderId) =>
      Effect.succeed(`Order ${orderId} received. Thank you for your purchase.`),
  }),
);

export const remoteError = (message: string) =>
  new RemoteServiceError({ message });
