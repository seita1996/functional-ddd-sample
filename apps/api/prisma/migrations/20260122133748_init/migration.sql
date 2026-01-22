-- CreateTable
CREATE TABLE "Order" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "customerEmail" TEXT NOT NULL,
    "shippingAddressLine1" TEXT NOT NULL,
    "shippingAddressLine2" TEXT,
    "shippingAddressCity" TEXT NOT NULL,
    "shippingAddressPostalCode" TEXT NOT NULL,
    "billingAddressLine1" TEXT NOT NULL,
    "billingAddressLine2" TEXT,
    "billingAddressCity" TEXT NOT NULL,
    "billingAddressPostalCode" TEXT NOT NULL,
    "amountToBill" REAL NOT NULL
);

-- CreateTable
CREATE TABLE "OrderLine" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "orderId" TEXT NOT NULL,
    "productCode" TEXT NOT NULL,
    "quantityType" TEXT NOT NULL,
    "quantityValue" REAL NOT NULL,
    "linePrice" REAL NOT NULL,
    CONSTRAINT "OrderLine_orderId_fkey" FOREIGN KEY ("orderId") REFERENCES "Order" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Product" (
    "code" TEXT NOT NULL PRIMARY KEY,
    "price" REAL NOT NULL
);

-- CreateTable
CREATE TABLE "AddressBlocklist" (
    "postalCode" TEXT NOT NULL PRIMARY KEY
);
