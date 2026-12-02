import Link from "next/link";
import Image from "next/image";

export default function Success() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center bg-white text-black p-6 text-center">

      <Image
        src="/success.gif"
        alt="Celebration"
        width={300}
        height={300}
        unoptimized
        className="mb-8"
      />

      <h1 className="text-4xl font-bold">
        Your transaction has been approved!
      </h1>

      <p className="mt-4 italic">
        That is the scenario of the best case
      </p>

      <Link href="/" className="bg-black text-white px-6 py-3 mt-6">
        Back to Home
      </Link>

    </main>
  );
}