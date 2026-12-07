import {
  createHash,
  createHmac,
  randomBytes,
  scryptSync,
  timingSafeEqual,
} from "crypto";
import { cookies } from "next/headers";
import { connection } from "next/server";
import { getTwoFactorVersion } from "@/lib/admin-2fa";
import { getMongoClient, withMongo } from "@/lib/mongodb";

const secret = process.env.ADMIN_SESSION_SECRET!;

type Admin = {
  _id: string;
  passwordHash: string;
  salt: string;
};

const admins = async () => (await getMongoClient())
  .db(process.env.MONGODB_DB || "massymilliano")
  .collection<Admin>("admins");

function passwordVersion(admin: Admin | null) {
  if (admin) return admin.passwordHash;

  const password = process.env.ADMIN_PASSWORD;

  if (!password) return null;

  return createHash("sha256").update(password).digest("hex");
}

export async function verifyPassword(password: string) {
  return withMongo(async () => {
  const admin = await (await admins()).findOne({ _id: "admin" });
  const version = passwordVersion(admin);

  if (!version || password.length > 128) return null;

  const entered = admin
    ? scryptSync(password, admin.salt, 64)
    : createHash("sha256").update(password).digest();

  const expected = Buffer.from(version, "hex");

  if (entered.length !== expected.length) return null;

  return timingSafeEqual(entered, expected) ? version : null;
  });
}

export async function checkPassword(password: string) {
  return (await verifyPassword(password)) !== null;
}

export async function changePassword(password: string) {
  return withMongo(async () => {
  const salt = randomBytes(16).toString("hex");
  const passwordHash = scryptSync(password, salt, 64).toString("hex");

  await (await admins()).updateOne(
    { _id: "admin" },
    { $set: { passwordHash, salt } },
    { upsert: true }
  );
  });
}

function signSession(
  expires: string,
  version: string,
  twoFactorVersion: string
) {
  return createHmac("sha256", secret)
    .update(`${expires}:${version}:${twoFactorVersion}`)
    .digest("hex");
}

export function createSession(
  version: string,
  twoFactorVersion: string
) {
  const expires = String(Date.now() + 8 * 60 * 60 * 1000);

  return `${expires}.${signSession(expires, version, twoFactorVersion)}`;
}

export async function isAdmin() {
  return withMongo(async () => {
  await connection();

  const cookie = await cookies();
  const token = cookie.get("casadrew_admin")?.value;

  if (!token) return false;

  const [expires, signature] = token.split(".");

  if (!signature || !/^\d+$/.test(expires)) return false;
  if (Date.now() >= Number(expires)) return false;
  if (!/^[a-f0-9]{64}$/.test(signature)) return false;

  const admin = await (await admins()).findOne({ _id: "admin" });
  const version = passwordVersion(admin);

  if (!version) return false;

  const twoFactorVersion = await getTwoFactorVersion();

  const expected = signSession(expires, version, twoFactorVersion);

  return timingSafeEqual(
    Buffer.from(signature, "hex"),
    Buffer.from(expected, "hex")
  );
  });
}