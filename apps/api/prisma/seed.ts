import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const products = [
  { code: "W1234", price: 10 },
  { code: "W9999", price: 35 },
  { code: "G123", price: 5 },
  { code: "G456", price: 12.5 }
];

const blocklist = [
  { postalCode: "0000" },
  { postalCode: "9999" }
];

async function main() {
  for (const product of products) {
    await prisma.product.upsert({
      where: { code: product.code },
      update: { price: product.price },
      create: product
    });
  }

  for (const entry of blocklist) {
    await prisma.addressBlocklist.upsert({
      where: { postalCode: entry.postalCode },
      update: {},
      create: entry
    });
  }
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
