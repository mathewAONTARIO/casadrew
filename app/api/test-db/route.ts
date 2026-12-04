import { getMongoClient, withMongo } from "@/lib/mongodb";

export async function GET() {
  return withMongo(async () => {
  try {
    await (await getMongoClient()).db("admin").command({ ping: 1 });

    return Response.json({ message: "MongoDB connected" });
  } catch {
    return Response.json(
      { message: "Connection failed" },
      { status: 500 }
    );
  }
  });
}