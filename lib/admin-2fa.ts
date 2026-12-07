import * as OTPAuth from "otpauth";
import {
  randomBytes,
  createCipheriv,
  createDecipheriv,
} from "crypto";
import { getMongoClient, withMongo } from "@/lib/mongodb";

const security = async () => (await getMongoClient()).db(process.env.MONGODB_DB || "massymilliano").collection<{
  _id: string;
  enabled: boolean;
  version: string;
  secret?: string;
  pendingSecret?: string;
  pendingExpiresAt?: Date;
  lastUsedStep: number;
}>("adminSecurity");

function getKey() {
  const key = process.env.ADMIN_2FA_ENCRYPTION_KEY;

  if (!key || !/^[a-f0-9]{64}$/i.test(key)) {
    throw new Error("Missing 2FA encryption key");
  }

  return Buffer.from(key, "hex");
}

function encrypt(secret: string) {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", getKey(), iv);

  const encrypted = Buffer.concat([
    cipher.update(secret, "utf8"),
    cipher.final(),
  ]);

  return [
    iv.toString("hex"),
    cipher.getAuthTag().toString("hex"),
    encrypted.toString("hex"),
  ].join(":");
}

function decrypt(value: string) {
  const [iv, tag, encrypted] = value.split(":");

  const decipher = createDecipheriv(
    "aes-256-gcm",
    getKey(),
    Buffer.from(iv, "hex")
  );

  decipher.setAuthTag(Buffer.from(tag, "hex"));

  return Buffer.concat([
    decipher.update(Buffer.from(encrypted, "hex")),
    decipher.final(),
  ]).toString("utf8");
}

function authenticator(secret: string) {
  return new OTPAuth.TOTP({
    issuer: "casadrew*",
    label: "Admin",
    algorithm: "SHA1",
    digits: 6,
    period: 30,
    secret: OTPAuth.Secret.fromBase32(secret),
  });
}

export async function startTwoFactor() {
  return withMongo(async () => {
  await (await security()).updateOne(
    { _id: "admin" },
    {
      $setOnInsert: {
        enabled: false,
        version: "off",
        lastUsedStep: -1,
      },
    },
    { upsert: true }
  );

  const secret = new OTPAuth.Secret({ size: 20 }).base32;

  await (await security()).updateOne(
    { _id: "admin", enabled: false },
    {
      $set: {
        pendingSecret: encrypt(secret),
        pendingExpiresAt: new Date(Date.now() + 10 * 60 * 1000),
      },
    }
  );
  });
}

export async function getTwoFactorSetup() {
  return withMongo(async () => {
  const admin = await (await security()).findOne({ _id: "admin" });

  if (admin?.enabled) {
    return { enabled: true };
  }

  if (
    admin?.pendingSecret &&
    admin.pendingExpiresAt &&
    admin.pendingExpiresAt.getTime() > Date.now()
  ) {
    const secret = decrypt(admin.pendingSecret);

    return {
      enabled: false,
      secret,
      uri: authenticator(secret).toString(),
    };
  }

  return { enabled: false };
  });
}

export async function confirmTwoFactor(code: string) {
  return withMongo(async () => {
  const admin = await (await security()).findOne({ _id: "admin" });

  if (
    !admin?.pendingSecret ||
    admin.enabled ||
    !admin.pendingExpiresAt ||
    admin.pendingExpiresAt.getTime() <= Date.now() ||
    !/^\d{6}$/.test(code)
  ) {
    return false;
  }

  const now = Date.now();

  const delta = authenticator(decrypt(admin.pendingSecret)).validate({
    token: code,
    timestamp: now,
    window: 1,
  });

  if (delta === null) return false;

  const result = await (await security()).updateOne(
    {
      _id: "admin",
      enabled: false,
      pendingSecret: admin.pendingSecret,
    },
    {
      $set: {
        enabled: true,
        secret: admin.pendingSecret,
        version: randomBytes(16).toString("hex"),
        lastUsedStep: Math.floor(now / 30000) + delta,
      },
      $unset: {
        pendingSecret: "",
        pendingExpiresAt: "",
      },
    }
  );

  return result.modifiedCount === 1;
  });
}

export async function getTwoFactorVersion() {
  return withMongo(async () => {
  const admin = await (await security()).findOne({ _id: "admin" });

  return admin?.enabled ? admin.version : "off";
  });
}

export async function verifyTwoFactor(code: string) {
  return withMongo(async () => {
  const admin = await (await security()).findOne({ _id: "admin" });

  if (!admin?.enabled) return "off";
  if (!admin.secret || !/^\d{6}$/.test(code)) return null;

  const now = Date.now();

  const delta = authenticator(decrypt(admin.secret)).validate({
    token: code,
    timestamp: now,
    window: 1,
  });

  if (delta === null) return null;

  const step = Math.floor(now / 30000) + delta;

  const result = await (await security()).updateOne(
    {
      _id: "admin",
      enabled: true,
      version: admin.version,
      lastUsedStep: { $lt: step },
    },
    { $set: { lastUsedStep: step } }
  );

  return result.modifiedCount === 1 ? admin.version : null;
  });
}