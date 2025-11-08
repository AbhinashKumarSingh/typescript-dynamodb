import { TransactWriteCommand } from "@aws-sdk/lib-dynamodb";
import { ddbDocClient, TABLE_NAME } from "./dynamo_client";
import { TransactionInput, TransactionResult } from "../models/types";
import { getCurrentBalance } from "./balance";

export async function transact(input: TransactionInput): Promise<TransactionResult> {
  const { idempotentKey, userId, amount, type } = input;
  const balanceChange = type === "debit" ? -amount : amount;

  // Build condition dynamically (debit vs credit)
  const conditionExpr =
    type === "debit"
      ? "(attribute_not_exists(idempotentKey) OR idempotentKey <> :idempotentKey) AND balance >= :minBalance"
      : "(attribute_not_exists(idempotentKey) OR idempotentKey <> :idempotentKey)";

  // Base values for all transactions
  const exprValues: Record<string, any> = {
    ":change": balanceChange,
    ":zero": 0,
    ":type": type,
    ":idempotentKey": idempotentKey,
  };

  // Only add :minBalance if debit
  if (type === "debit") {
    exprValues[":minBalance"] = amount;
  }

  const transactParams = {
    TransactItems: [
      {
        Update: {
          TableName: TABLE_NAME,
          Key: { PK: `USER#${userId}`, SK: "PROFILE" },
          UpdateExpression: `
            SET balance = if_not_exists(balance, :zero) + :change,
                idempotentKey = :idempotentKey,
                lastType = :type
          `,
          ConditionExpression: conditionExpr,
          ExpressionAttributeValues: exprValues,
        },
      },
      {
        Put: {
          TableName: TABLE_NAME,
          Item: {
            PK: `USER#${userId}`,
            SK: `TX#${idempotentKey}`,
            idempotentKey,
            userId,
            amount,
            type,
            timestamp: new Date().toISOString(),
          },
          ConditionExpression: "attribute_not_exists(SK)",
        },
      },
    ],
  };

  try {
    await ddbDocClient.send(new TransactWriteCommand(transactParams));
    const newBalance = await getCurrentBalance({ userId });
    return { success: true, message: `${type} successful`, newBalance };
  } catch (err: any) {
      
    if (
      err.name === "ConditionalCheckFailedException" ||
      err.name === "TransactionCanceledException"
    ) {
      return {
        success: false,
        message: "Duplicate transaction or insufficient balance",
      };
    }
  
    console.error(" Unexpected Error:", err);
    throw err;
  }
  
}
