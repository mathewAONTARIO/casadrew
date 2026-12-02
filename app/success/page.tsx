import Link from "next/link";

export default function Success() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center bg-white text-black p-6">

      <h1 className="text-4xl font-bold">Thank you!</h1>

      <p className="mt-4">Your order has been received.</p>

      <Link href="/" className="bg-black text-white px-6 py-3 mt-6">
        Back to Home
      </Link>

    </main>
  );
}