import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { isAdmin, checkPassword, changePassword } from "@/lib/admin";

async function updatePassword(formData: FormData) {
  "use server";

  if (!(await isAdmin())) {
    redirect("/admin/login");
  }

  const current = String(formData.get("current") || "");
  const password = String(formData.get("password") || "");
  const confirm = String(formData.get("confirm") || "");

  if (!(await checkPassword(current))) {
    redirect("/admin/settings?error=current");
  }

  if (password.length < 12 || password.length > 128) {
    redirect("/admin/settings?error=length");
  }

  if (password !== confirm) {
    redirect("/admin/settings?error=match");
  }

  await changePassword(password);

  const cookie = await cookies();
  cookie.delete("casadrew_admin");

  redirect("/admin/login");
}

async function Settings({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  if (!(await isAdmin())) {
    redirect("/admin/login");
  }

  const { error } = await searchParams;

  return (
    <main className="min-h-screen bg-neutral-100 p-8">

      <div className="max-w-lg mx-auto bg-white p-8">

        <h1 className="text-3xl font-bold">casadrew* Settings</h1>

        <h2 className="text-2xl font-bold mt-8 mb-6">
          Change Password
        </h2>

        <form action={updatePassword}>

          <label>Current Password</label>

          <input
            type="password"
            name="current"
            className="w-full border p-3 mt-2 mb-6"
            required
          />

          <label>New Password</label>

          <input
            type="password"
            name="password"
            className="w-full border p-3 mt-2 mb-6"
            minLength={12}
            maxLength={128}
            required
          />

          <label>Confirm Password</label>

          <input
            type="password"
            name="confirm"
            className="w-full border p-3 mt-2 mb-6"
            required
          />

          {error === "current" && (
            <p className="text-red-600 mb-4">
              Current password is incorrect.
            </p>
          )}

          {error === "length" && (
            <p className="text-red-600 mb-4">
              Password must contain 12–128 characters.
            </p>
          )}

          {error === "match" && (
            <p className="text-red-600 mb-4">
              Passwords do not match.
            </p>
          )}

          <button className="w-full bg-black text-white p-3">
            Change Password
          </button>

        </form>

        <div className="border-t mt-10 pt-8">

          <h2 className="text-2xl font-bold">
            Two-Factor Authentication
          </h2>

          <p className="mt-3 text-sm text-gray-600">
            Add extra security to your admin account.
          </p>

          <Link
            href="/admin/settings/2fa"
            className="block border border-black text-center p-3 mt-6"
          >
            Manage 2FA
          </Link>

        </div>

        <Link
          href="/admin"
          className="block text-center mt-8 underline"
        >
          Back to Dashboard
        </Link>

      </div>

    </main>
  );
}

export default function AdminSettings({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  return (
    <Suspense fallback={<p>Loading...</p>}>
      <Settings searchParams={searchParams} />
    </Suspense>
  );
}