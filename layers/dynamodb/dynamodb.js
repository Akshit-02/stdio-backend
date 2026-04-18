import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import {
  DeleteCommand,
  DynamoDBDocumentClient,
  GetCommand,
  PutCommand,
  QueryCommand,
  ScanCommand,
  UpdateCommand,
} from "@aws-sdk/lib-dynamodb";

let dbClient;

export function getDynamoClient() {
  if (!dbClient) {
    const client = new DynamoDBClient();
    dbClient = DynamoDBDocumentClient.from(client);
  }
  return dbClient;
}

export const genericGet = async ({ tableName, keyData }) => {
  const command = new GetCommand({
    TableName: tableName,
    Key: keyData,
  });
  const db = getDynamoClient();
  const response = await db.send(command);
  return response.Item;
};

export const genericScan = async ({
  tableName,
  filterExpression,
  expressionAttributeValues,
  expressionAttributeNames = {},
  exclusiveStartKey = undefined,
  limit = undefined,
}) => {
  const params = {
    TableName: tableName,
    ...(filterExpression && {
      FilterExpression: filterExpression,
      ExpressionAttributeValues: expressionAttributeValues,
    }),
    ...(Object.keys(expressionAttributeNames).length > 0 && {
      ExpressionAttributeNames: expressionAttributeNames,
    }),
    ...(exclusiveStartKey && { ExclusiveStartKey: exclusiveStartKey }),
    ...(limit && { Limit: limit }),
  };

  const db = getDynamoClient();
  const response = await db.send(new ScanCommand(params));
  return {
    items: response.Items || [],
    lastEvaluatedKey: response.LastEvaluatedKey || null,
  };
};

export const genericQuery = async ({
  tableName,
  keyConditionExpression,
  expressionAttributeValues,
  indexName = null,
  options = {},
  sortDescending = false,
}) => {
  const command = new QueryCommand({
    TableName: tableName,
    KeyConditionExpression: keyConditionExpression,
    ExpressionAttributeValues: expressionAttributeValues,
    ...(indexName && { IndexName: indexName }),
    ScanIndexForward: !sortDescending,
    ...options,
  });
  const db = getDynamoClient();
  const response = await db.send(command);
  return response.Items || [];
};

export const genericCreate = async ({ tableName, item }) => {
  const command = new PutCommand({
    TableName: tableName,
    Item: item,
  });
  const db = getDynamoClient();
  await db.send(command);
  return item;
};

export const genericUpdate = async ({ tableName, keyData, updateData }) => {
  const filteredUpdateData = { ...updateData };
  Object.keys(keyData).forEach((key) => {
    delete filteredUpdateData[key];
  });

  const updateExpression = [];
  const expressionAttributeValues = {};
  const expressionAttributeNames = {};

  Object.entries(filteredUpdateData).forEach(([key, value]) => {
    if (value !== undefined && value !== null) {
      const attributeName = `#${key}`;
      const attributeValue = `:${key}`;

      updateExpression.push(`${attributeName} = ${attributeValue}`);
      expressionAttributeValues[attributeValue] = value;
      expressionAttributeNames[attributeName] = key;
    }
  });

  if (updateExpression.length === 0) {
    throw new Error("No valid attributes to update");
  }

  const params = new UpdateCommand({
    TableName: tableName,
    Key: keyData,
    UpdateExpression: `SET ${updateExpression.join(", ")}`,
    ExpressionAttributeValues: expressionAttributeValues,
    ExpressionAttributeNames: expressionAttributeNames,
    ReturnValues: "ALL_NEW",
  });
  const db = getDynamoClient();
  const result = await db.send(params);
  return result.Attributes;
};

export const genericDelete = async ({ tableName, keyData }) => {
  try {
    const command = new DeleteCommand({
      TableName: tableName,
      Key: keyData,
    });
    const db = getDynamoClient();
    await db.send(command);
    return true;
  } catch (error) {
    console.error("Error:", error);
    return false;
  }
};

export const genericQueryWithPagination = async ({
  tableName,
  keyConditionExpression,
  expressionAttributeValues,
  indexName = null,
  exclusiveStartKey = null,
  scanIndexForward = false,
  options = {},
}) => {
  const command = new QueryCommand({
    TableName: tableName,
    KeyConditionExpression: keyConditionExpression,
    ExpressionAttributeValues: expressionAttributeValues,
    ScanIndexForward: scanIndexForward,
    ...(indexName && { IndexName: indexName }),
    ...(exclusiveStartKey && { ExclusiveStartKey: exclusiveStartKey }),
    ...options,
  });
  const db = getDynamoClient();
  const response = await db.send(command);

  return {
    items: response.Items || [],
    lastEvaluatedKey: response.LastEvaluatedKey,
  };
};

export const genericScanWithPagination = async ({
  tableName,
  filterExpression = null,
  expressionAttributeValues = {},
  expressionAttributeNames = {},
  exclusiveStartKey = null,
}) => {
  const command = new ScanCommand({
    TableName: tableName,
    ...(filterExpression && { FilterExpression: filterExpression }),
    ...(Object.keys(expressionAttributeValues).length > 0 && {
      ExpressionAttributeValues: expressionAttributeValues,
    }),
    ...(Object.keys(expressionAttributeNames).length > 0 && {
      ExpressionAttributeNames: expressionAttributeNames,
    }),
    ...(exclusiveStartKey && { ExclusiveStartKey: exclusiveStartKey }),
  });
  const db = getDynamoClient();
  const response = await db.send(command);

  return {
    items: response.Items || [],
    lastEvaluatedKey: response.LastEvaluatedKey,
  };
};
