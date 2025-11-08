import { ensureTableExists } from "../services/dynamo_client";
import { createUserIfNotExists, getCurrentBalance } from "../services/balance";
import { transact } from "../services/transact";
import { v4 as uuid } from "uuid";

async function runTests() {
  console.log(" Running wallet tests...");
  await ensureTableExists();
  await createUserIfNotExists("1");

  console.log(" Initial Balance:", await getCurrentBalance({ userId: "1" }));

  // 1 Credit 50
  console.log("\n Test 1: Credit 100");
  console.log(await transact({ idempotentKey: uuid(), userId: "1", amount: 100, type: "credit" }));

  // 2 Debit 30
  console.log("\n Test 2: Debit 30");
  console.log(await transact({ idempotentKey: uuid(), userId: "1", amount: 30, type: "debit" }));

  // 3 Retry same debit (idempotent)
  console.log("\n Test 3: Retry same debit");
  const idempotentKey = uuid();
  console.log("\n: Debit 20");
  console.log(await transact({ idempotentKey, userId: "1", amount: 20, type: "debit" }));
  console.log(await transact({ idempotentKey, userId: "1", amount: 20, type: "debit" }));

  // 4 Debit beyond balance
  console.log("\n Test 4: Insufficient balance");
  console.log(await transact({ idempotentKey: uuid(), userId: "1", amount: 1000, type: "debit" }));

  // 5 Final balance
  console.log("\n Final Balance:", await getCurrentBalance({ userId: "1" }));
}

runTests().catch((err) => console.error("Test run failed:", err));
