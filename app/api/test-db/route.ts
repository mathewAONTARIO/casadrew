import { getMongoClient, withMongo } from "@/lib/mongodb";

export async function GET() {
  try {
    return await withMongo(async () => {
      const client = await getMongoClient();

      await client.db("admin").command({ ping: 1 });

      return Response.json({ message: "MongoDB connected" });
    });
  } catch (error) {
    console.error("MongoDB connection failed:", error);

    return Response.json(
      { message: "Connection failed" },
      { status: 500 }
    );
  }
}