import client from "@/lib/mongodb";

export async function GET() {
  try {
    await client.db("admin").command({ ping: 1 });

    return Response.json({ message: "MongoDB connected" });
  } catch {
    return Response.json(
      { message: "Connection failed" },
      { status: 500 }
    );
  }
}