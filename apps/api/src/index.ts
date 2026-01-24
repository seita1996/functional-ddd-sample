import {
  type DomainError,
  PricingError,
  placeOrder,
  RemoteServiceError,
  type UnvalidatedOrder,
  ValidationError,
} from "@functional-ddd/domain";
import { serve } from "@hono/node-server";
import { Effect } from "effect";
import { Hono } from "hono";
import { fromDomain } from "./dto";
import { PrismaLayer, PrismaService } from "./prisma";
import { DomainLayer } from "./services";

const app = new Hono();

app.post("/orders", async (c) => {
  const body = (await c.req.json()) as UnvalidatedOrder;

  const program = Effect.gen(function* (_) {
    const result = yield* _(placeOrder(body));
    const prisma = yield* _(PrismaService);
    const data = fromDomain(result.pricedOrder);
    yield* _(Effect.promise(() => prisma.order.create({ data })));
    return result;
  });

  try {
    const result = await Effect.runPromise(
      program.pipe(Effect.provide(DomainLayer), Effect.provide(PrismaLayer)),
    );

    return c.json(
      {
        orderId: result.pricedOrder.orderId,
        events: result.events,
      },
      201,
    );
  } catch (error) {
    const domainError = error as DomainError;
    if (domainError instanceof ValidationError) {
      return c.json(
        { error: domainError._tag, message: domainError.message },
        400,
      );
    }
    if (domainError instanceof PricingError) {
      return c.json(
        { error: domainError._tag, message: domainError.message },
        422,
      );
    }
    if (domainError instanceof RemoteServiceError) {
      return c.json(
        { error: domainError._tag, message: domainError.message },
        502,
      );
    }
    return c.json({ error: "UnknownError" }, 500);
  }
});

serve({
  fetch: app.fetch,
  port: 3000,
});

console.log("API server running on http://localhost:3000");
