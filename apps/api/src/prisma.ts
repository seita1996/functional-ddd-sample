import { PrismaClient } from "@prisma/client";
import { Context, Effect, Layer } from "effect";

export class PrismaService extends Context.Tag("PrismaService")<
  PrismaService,
  PrismaClient
>() {}

const makePrisma = Effect.acquireRelease(
  Effect.sync(() => new PrismaClient()),
  (client) => Effect.promise(() => client.$disconnect()),
);

export const PrismaLayer = Layer.scoped(PrismaService, makePrisma);
