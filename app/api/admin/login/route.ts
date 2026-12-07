import { NextResponse } from "next/server";
import { verifyPassword, createSession } from "@/lib/admin";
import { verifyTwoFactor } from "@/lib/admin-2fa";
import { getMongoClient, withMongo } from "@/lib/mongodb";

export async function POST(req: Request) {
  return withMongo(async () => {
  const { password, code } = await req.json();

  if (typeof password !== "string" || password.length > 128) {
    return NextResponse.json(
      { message: "Invalid password" },
      { status: 401 }
    );
  }

  const attempts = (await getMongoClient())
    .db(process.env.MONGODB_DB || "massymilliano")
    .collection<{
      _id: string;
      count: number;
      expiresAt: Date;
    }>("loginAttempts");

  const window = 5 * 60 * 1000;
  const period = Math.floor(Date.now() / window);
  const expiresAt = new Date((period + 1) * window);

  await attempts.createIndex(
    { expiresAt: 1 },
    { expireAfterSeconds: 0 }
  );

  const attempt = await attempts.findOneAndUpdate(
    { _id: `admin-${period}` },
    {
      $inc: { count: 1 },
      $setOnInsert: { expiresAt },
    },
    {
      upsert: true,
      returnDocument: "after",
    }
  );

  if (!attempt || attempt.count > 5) {
    return NextResponse.json(
      { message: "Too many attempts. Try again in 5 minutes." },
      { status: 429 }
    );
  }

  const version = await verifyPassword(password);

  if (!version) {
    return NextResponse.json(
      { message: "Incorrect password" },
      { status: 401 }
    );
  }

  const twoFactorVersion = await verifyTwoFactor(
    typeof code === "string" ? code : ""
  );

  if (!twoFactorVersion) {
    return NextResponse.json(
      { message: "Invalid or expired authenticator code" },
      { status: 401 }
    );
  }

  const res = NextResponse.json({ success: true });

  res.cookies.set(
    "casadrew_admin",
    createSession(version, twoFactorVersion),
    {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: 60 * 60 * 8,
      path: "/",
    }
  );

  return res;
  });
}