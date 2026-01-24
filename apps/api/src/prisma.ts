import { Context, Effect, Layer } from "effect";
import { PrismaClient } from "@prisma/client";

export class PrismaService extends Context.Tag("PrismaService")<
  PrismaService,
  PrismaClient
>() {}

const makePrisma = Effect.acquireRelease(
  Effect.sync(() => new PrismaClient()),
  (client) => Effect.promise(() => client.$disconnect()),
);

export const PrismaLayer = Layer.scoped(PrismaService, makePrisma);
