import { MongoClient } from "mongodb";
import { AsyncLocalStorage } from "node:async_hooks";

type MongoScope = {
  client?: MongoClient;
  connection?: Promise<MongoClient>;
};

const storage = new AsyncLocalStorage<MongoScope>();

export async function withMongo<T>(run: () => Promise<T>): Promise<T> {
  if (storage.getStore()) return run();

  const scope: MongoScope = {};

  return storage.run(scope, async () => {
    try {
      return await run();
    } finally {
      await scope.client?.close();
    }
  });
}

export async function getMongoClient(): Promise<MongoClient> {
  const scope = storage.getStore();

  if (!scope) throw new Error("Missing MongoDB request scope");

  if (!scope.connection) {
    const uri = process.env.MONGODB_URI;

    if (!uri) throw new Error("Missing MongoDB URI");

    scope.client = new MongoClient(uri);
    scope.connection = scope.client.connect();
  }

  return scope.connection;
}
