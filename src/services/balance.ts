import { ddbDocClient, TABLE_NAME } from "./dynamo_client";
import { GetCommand, PutCommand } from "@aws-sdk/lib-dynamodb";
import { UserBalanceInput } from "../models/types";

export async function getCurrentBalance(input: UserBalanceInput): Promise<number> {
  const { userId } = input;

  const result = await ddbDocClient.send(
    new GetCommand({
      TableName: TABLE_NAME,
      Key: { PK: `USER#${userId}`, SK: "PROFILE" }
    })
  );

  if (!result.Item) throw new Error(`User with ID ${userId} not found`);
  return result.Item.balance;
}

export async function createUserIfNotExists(userId: string) {
  try {
    await ddbDocClient.send(
      new PutCommand({
        TableName: TABLE_NAME,
        Item: {
          PK: `USER#${userId}`,
          SK: "PROFILE",
          userId,
          balance: 100,
          updatedAt: new Date().toISOString()
        },
        ConditionExpression: "attribute_not_exists(PK)"
      })
    );
    console.log(` Created new user with balance 100`);
  } catch {
    console.log(` User already exists`);
  }
}
