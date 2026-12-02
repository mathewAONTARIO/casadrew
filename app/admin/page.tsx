"use client";

import { useState } from "react";
import Image from "next/image";

export default function Home() {
  const [quantity, setQuantity] = useState(0);
  const [cartOpen, setCartOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const price = 20;

  async function checkout() {
    setLoading(true);

    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ quantity }),
      });

      const data = await res.json();

      if (!res.ok || !data.url) {
        throw new Error("Checkout failed");
      }

      window.location.href = data.url;
    } catch {
      alert("Checkout failed. Please try again.");
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-white text-black">

      <nav className="flex flex-wrap items-center justify-between px-8 py-6 border-b gap-4">
        <h1 className="text-3xl font-bold">CasaDrew*</h1>

        <div className="flex flex-wrap gap-6 text-sm uppercase">
          <a href="#work">Work</a>
          <a href="#shop">Shop</a>
          <a href="#about">About</a>
          <a href="#contact">Contact</a>

          <button onClick={() => setCartOpen(true)}>
            Cart ({quantity})
          </button>
        </div>
      </nav>

      <section className="min-h-[85vh] bg-neutral-900 text-white flex flex-col items-center justify-center text-center px-6">

        <h2 className="text-6xl md:text-9xl font-bold tracking-tighter">
          CasaDrew*
        </h2>

        <p className="mt-6 tracking-widest uppercase">
          Photography & Culture
        </p>

        <a
          href="#work"
          className="border border-white px-8 py-3 mt-10"
        >
          Explore Work
        </a>

      </section>

      <section id="work" className="px-8 py-24">

        <h2 className="text-4xl font-bold mb-10">Selected Work</h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-neutral-200 aspect-[3/4]"></div>
          <div className="bg-neutral-300 aspect-[3/4]"></div>
          <div className="bg-neutral-200 aspect-[3/4]"></div>
        </div>

      </section>

      <section id="shop" className="bg-neutral-100 px-8 py-24">

        <div className="grid md:grid-cols-2 items-center gap-12 max-w-6xl mx-auto">

          <Image
            src="/images/magazine/magazine-vol1.jpeg"
            alt="CasaDrew* Mag Vol 1"
            width={2048}
            height={1357}
            className="w-full h-auto"
          />

          <div>

            <p className="uppercase tracking-widest text-sm">
              Latest Release
            </p>

            <h2 className="text-5xl font-bold mt-4">
              CasaDrew* Mag Vol 1
            </h2>

            <p className="text-xl mt-6">
              ${price.toFixed(2)} CAD
            </p>

            <button
              onClick={() => {
                setQuantity(prev => Math.min(prev + 1, 20));
                setCartOpen(true);
              }}
              disabled={loading}
              className="bg-black text-white px-10 py-4 mt-8"
            >
              Add to Cart
            </button>

          </div>

        </div>

      </section>

      {cartOpen && (
        <div className="fixed inset-0 bg-black/50 z-50">

          <div className="absolute right-0 top-0 h-full w-full max-w-md bg-white p-8 overflow-y-auto">

            <div className="flex justify-between items-center mb-10">

              <h2 className="text-3xl font-bold">Your Cart</h2>

              <button onClick={() => setCartOpen(false)}>
                Close
              </button>

            </div>

            {quantity === 0 ? (
              <p>Your cart is empty.</p>
            ) : (
              <>

                <div className="flex gap-4 border-b pb-6">

                  <Image
                    src="/images/magazine/magazine-vol1.jpeg"
                    alt="CasaDrew* Mag Vol 1"
                    width={100}
                    height={100}
                    className="w-24 h-32 object-cover"
                  />

                  <div>

                    <h3 className="font-bold">
                      CasaDrew* Mag Vol 1
                    </h3>

                    <p className="mt-2">
                      ${price.toFixed(2)} CAD
                    </p>

                    <div className="flex items-center gap-4 mt-4">

                      <button
                        onClick={() => setQuantity(prev => Math.max(prev - 1, 0))}
                        disabled={loading}
                        className="border px-3 py-1"
                      >
                        -
                      </button>

                      <span>{quantity}</span>

                      <button
                        onClick={() => setQuantity(prev => Math.min(prev + 1, 20))}
                        disabled={loading || quantity === 20}
                        className="border px-3 py-1"
                      >
                        +
                      </button>

                    </div>

                  </div>

                </div>

                <div className="flex justify-between mt-8 font-bold">
                  <span>Subtotal</span>
                  <span>${(price * quantity).toFixed(2)} CAD</span>
                </div>

                <button
                  onClick={checkout}
                  disabled={loading}
                  className="w-full bg-black text-white py-4 mt-6 disabled:opacity-50"
                >
                  {loading ? "Loading..." : "Checkout"}
                </button>

                <button
                  onClick={() => setQuantity(0)}
                  disabled={loading}
                  className="underline mt-4"
                >
                  Remove Item
                </button>

              </>
            )}

          </div>

        </div>
      )}

      <section id="about" className="px-8 py-24">
        <h2 className="text-4xl font-bold mb-6">About CasaDrew*</h2>
        <p>More about CasaDrew* coming soon.</p>
      </section>

      <section id="contact" className="bg-black text-white px-8 py-20">
        <h2 className="text-4xl font-bold mb-6">Contact</h2>
        <p>For inquiries and collaborations.</p>
      </section>

      <footer className="bg-black text-white border-t border-neutral-700 p-6 text-center">
        © 2026 CasaDrew*
      </footer>

    </main>
  );
}