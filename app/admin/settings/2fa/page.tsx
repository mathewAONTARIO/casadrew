import { Suspense } from "react";
import Link from "next/link";
import Image from "next/image";
import QRCode from "qrcode";
import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { isAdmin, checkPassword } from "@/lib/admin";
import {
  startTwoFactor,
  getTwoFactorSetup,
  confirmTwoFactor,
} from "@/lib/admin-2fa";

async function startSetup(formData: FormData) {
  "use server";

  if (!(await isAdmin())) {
    redirect("/admin/login");
  }

  const password = String(formData.get("password") || "");

  if (!(await checkPassword(password))) {
    redirect("/admin/settings/2fa?error=password");
  }

  await startTwoFactor();

  redirect("/admin/settings/2fa");
}

async function enableTwoFactor(formData: FormData) {
  "use server";

  if (!(await isAdmin())) {
    redirect("/admin/login");
  }

  const password = String(formData.get("password") || "");
  const code = String(formData.get("code") || "");

  if (!(await checkPassword(password))) {
    redirect("/admin/settings/2fa?error=password");
  }

  if (!(await confirmTwoFactor(code))) {
    redirect("/admin/settings/2fa?error=code");
  }

  const cookie = await cookies();
  cookie.delete("casadrew_admin");

  redirect("/admin/login");
}

async function TwoFactor({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  if (!(await isAdmin())) {
    redirect("/admin/login");
  }

  const setup = await getTwoFactorSetup();
  const { error } = await searchParams;

  const qr = setup.uri
    ? await QRCode.toDataURL(setup.uri)
    : null;

  return (
    <main className="min-h-screen bg-neutral-100 p-8">

      <div className="max-w-lg mx-auto bg-white p-8">

        <h1 className="text-3xl font-bold">casadrew*</h1>

        <h2 className="text-2xl font-bold mt-6">
          Two-Factor Authentication
        </h2>

        {setup.enabled ? (
          <p className="text-green-600 mt-6">
            Two-factor authentication is enabled.
          </p>
        ) : (
          <>
            {error === "password" && (
              <p className="text-red-600 mt-4">
                Incorrect password.
              </p>
            )}

            {error === "code" && (
              <p className="text-red-600 mt-4">
                Invalid or expired code.
              </p>
            )}

            {qr ? (
              <>
                <p className="mt-6">
                  Scan this QR code using your authenticator app.
                </p>

                <Image
                  src={qr}
                  alt="Authenticator QR code"
                  width={220}
                  height={220}
                  unoptimized
                  className="mx-auto my-6"
                />

                <p className="text-sm break-all mb-6">
                  Manual setup key: {setup.secret}
                </p>

                <form action={enableTwoFactor}>

                  <input
                    type="password"
                    name="password"
                    placeholder="Current password"
                    className="w-full border p-3 mb-4"
                    required
                  />

                  <input
                    type="text"
                    name="code"
                    inputMode="numeric"
                    placeholder="Enter six-digit code"
                    maxLength={6}
                    className="w-full border p-3"
                    required
                  />

                  <button className="w-full bg-black text-white p-3 mt-6">
                    Enable 2FA
                  </button>

                </form>
              </>
            ) : (
              <form action={startSetup} className="mt-6">

                <input
                  type="password"
                  name="password"
                  placeholder="Current password"
                  className="w-full border p-3"
                  required
                />

                <button className="w-full bg-black text-white p-3 mt-6">
                  Set Up 2FA
                </button>

              </form>
            )}
          </>
        )}

        <Link
          href="/admin/settings"
          className="block text-center underline mt-6"
        >
          Back to Settings
        </Link>

      </div>

    </main>
  );
}

export default function TwoFactorPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  return (
    <Suspense fallback={<p>Loading...</p>}>
      <TwoFactor searchParams={searchParams} />
    </Suspense>
  );
}