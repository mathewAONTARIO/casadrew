"use client";

import { useState } from "react";

export default function Login() {
  const [password, setPassword] = useState("");
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function login(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ password, code }),
      });

      const data = await res.json();

      if (res.ok) {
        window.location.href = "/admin";
      } else {
        setError(data.message || "Login failed");
      }
    } catch {
      setError("Login failed. Try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen flex items-center justify-center bg-neutral-100 p-6">

      <form onSubmit={login} className="bg-white p-10 w-full max-w-md">

        <h1 className="text-4xl font-bold">casadrew*</h1>

        <p className="mt-2 mb-8">Admin Login</p>

        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={e => setPassword(e.target.value)}
          className="w-full border p-3"
          required
        />

        <input
          type="text"
          inputMode="numeric"
          autoComplete="one-time-code"
          placeholder="Authenticator code"
          value={code}
          onChange={e => setCode(e.target.value)}
          maxLength={6}
          className="w-full border p-3 mt-4"
        />

        <p className="text-sm text-gray-500 mt-2">
          Required if two-factor authentication is enabled.
        </p>

        {error && (
          <p className="text-red-600 mt-3">{error}</p>
        )}

        <button
          disabled={loading}
          className="w-full bg-black text-white p-3 mt-6 disabled:opacity-50"
        >
          {loading ? "Logging in..." : "Login"}
        </button>

      </form>

    </main>
  );
}