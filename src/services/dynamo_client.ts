import {
    DynamoDBClient,
    CreateTableCommand,
    DescribeTableCommand
  } from "@aws-sdk/client-dynamodb";
  import { DynamoDBDocumentClient } from "@aws-sdk/lib-dynamodb";
  
  export const TABLE_NAME = "UserWallet";
  
  const client = new DynamoDBClient({ region: "us-east-1",
    endpoint: "http://localhost:8000", //  local DynamoDB
    credentials: {
      accessKeyId: "KeyId",      
      secretAccessKey: "SecretAccessKey",
    },});
  export const ddbDocClient = DynamoDBDocumentClient.from(client);
  
  export async function ensureTableExists() {
    try {
      await client.send(new DescribeTableCommand({ TableName: TABLE_NAME }));
      console.log(` Table "${TABLE_NAME}" already exists`);
    } catch {
      console.log(` Creating table "${TABLE_NAME}"...`);
      await client.send(
        new CreateTableCommand({
          TableName: TABLE_NAME,
          AttributeDefinitions: [
            { AttributeName: "PK", AttributeType: "S" },
            { AttributeName: "SK", AttributeType: "S" }
          ],
          KeySchema: [
            { AttributeName: "PK", KeyType: "HASH" },
            { AttributeName: "SK", KeyType: "RANGE" }
          ],
          BillingMode: "PAY_PER_REQUEST"
        })
      );
      console.log(`Table "${TABLE_NAME}" created`);
    }
  }
  