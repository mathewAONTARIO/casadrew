import { Suspense } from "react";
import Image from "next/image";
import Stripe from "stripe";
import ClearCart from "./clear-cart";

async function Success({
  searchParams,
}: {
  searchParams: Promise<{ session_id?: string }>;
}) {
  const { session_id } = await searchParams;

  let paid = false;

  if (typeof session_id === "string") {
    try {
      const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);

      const session = await stripe.checkout.sessions.retrieve(
        session_id
      );

      paid = session.payment_status === "paid";
    } catch {
      console.error("Could not verify payment");
    }
  }

  return (
    <main className="min-h-screen bg-white text-black flex flex-col items-center justify-center text-center px-6">

      {paid && session_id ? (
        <>
          <ClearCart sessionId={session_id} />

          <Image
            src="/success.gif"
            alt="Celebration"
            width={300}
            height={300}
            unoptimized
            className="mb-8 h-auto"
          />

          <h1 className="text-3xl md:text-4xl font-bold">
            Your transaction has been approved!
          </h1>

          <p className="italic mt-4">
            That is the scenario of the best case
          </p>
        </>
      ) : (
        <h1 className="text-3xl font-bold">
          Payment confirmation unavailable.
        </h1>
      )}

      <a
        href="/"
        className="bg-black text-white px-8 py-4 mt-8"
      >
        Back to Home
      </a>

    </main>
  );
}

export default function SuccessPage({
  searchParams,
}: {
  searchParams: Promise<{ session_id?: string }>;
}) {
  return (
    <Suspense fallback={<p>Confirming payment...</p>}>
      <Success searchParams={searchParams} />
    </Suspense>
  );
}