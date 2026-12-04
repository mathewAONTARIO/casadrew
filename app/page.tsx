"use client";

import { useState, useEffect } from "react";
import Image from "next/image";

const workImages = [
"image00007.jpeg",
            "image00017.jpeg",
            "image00019.jpeg",
            "image00001.jpeg",
            "image00010.jpeg",
            "image00021.jpeg",
            "image00034.jpeg",
            "image00015.jpeg",
            "image00031.jpeg",
            "image00027.jpeg",
            "image00008.jpeg",
            "image00023.jpeg",
            "image00030.jpeg",
            "image00037.jpeg",
            "image00040.jpeg",
];

const slides = [
  ...workImages.map(image => `/images/work/${image}`),
  "/images/magazine/magazine-vol1.jpeg",
  ...[
  "/images/slideshow/IMG_0833.JPEG",
  "/images/slideshow/IMG_0843.JPEG",
  "/images/slideshow/IMG_0948.JPEG",
  "/images/slideshow/IMG_1277.JPEG",
  "/images/slideshow/IMG_1772.JPEG",
  "/images/slideshow/IMG_2510.JPEG",
  "/images/slideshow/IMG_3244.JPEG",
  "/images/slideshow/IMG_3404.JPEG",
  "/images/slideshow/IMG_3605.JPEG",
  "/images/slideshow/IMG_4670.JPEG",
  "/images/slideshow/IMG_4674.JPEG",
  "/images/slideshow/IMG_4681.JPEG",
  "/images/slideshow/IMG_4683.JPEG",
  "/images/slideshow/IMG_4695.JPEG",
  "/images/slideshow/IMG_5044.JPEG",
  "/images/slideshow/IMG_5068.JPEG",
  "/images/slideshow/IMG_6629.JPEG",
  "/images/slideshow/IMG_7129.JPG",
  "/images/slideshow/IMG_7966.JPEG",
  "/images/slideshow/IMG_9132.JPEG",
  "/images/slideshow/IMG_9246.JPEG"
],
];

export default function Home() {
  useEffect(() => {
    const navigation = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming;

    if (navigation?.type === "reload") {
      window.history.scrollRestoration = "manual";
      window.history.replaceState(
        window.history.state,
        "",
        window.location.pathname + window.location.search
      );
      window.scrollTo(0, 0);
    }
  }, []);

  const [slide, setSlide] = useState(0);
  const [firstSlideReady, setFirstSlideReady] = useState(false);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setPaused(true);
    }
  }, []);

  useEffect(() => {
    if (paused || !firstSlideReady) return;

    const timer = setInterval(() => {
      setSlide(current => (current + 1) % slides.length);
    }, 500);

    return () => clearInterval(timer);
  }, [paused, firstSlideReady]);

  const [quantity, setQuantity] = useState(0);
  const [deliveryMethod, setDeliveryMethod] = useState("pickup");
  const [cartLoaded, setCartLoaded] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    try {
      const saved = Number(localStorage.getItem("casadrew_cart"));

      if (Number.isInteger(saved)) {
        setQuantity(Math.max(0, Math.min(saved, 20)));
      }

      const method = localStorage.getItem("casadrew_delivery");

      if (method === "pickup" || method === "shipping") {
        setDeliveryMethod(method);
      }
    } catch {
    } finally {
      setCartLoaded(true);
    }
  }, []);

  useEffect(() => {
    if (cartLoaded) {
      try {
        localStorage.setItem("casadrew_cart", String(quantity));
        localStorage.setItem("casadrew_delivery", deliveryMethod);
      } catch {}
    }
  }, [quantity, deliveryMethod, cartLoaded]);

  const price = 20;

  async function checkout() {
    setLoading(true);

    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ quantity, deliveryMethod }),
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

        <h1 className="text-8xl font-bold leading-none">
          *
        </h1>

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

      <section className="relative min-h-[85vh] overflow-hidden bg-neutral-900 text-white flex flex-col items-center justify-center text-center px-6">

        <div className="absolute inset-0" aria-hidden="true">
          {slides.map((image, index) => (
            [
              slide,
              (slide + 1) % slides.length,
              (slide + 2) % slides.length,
              (slide - 1 + slides.length) % slides.length
            ].includes(index) &&
            <Image
              key={image}
              src={image}
              alt=""
              fill
              sizes="100vw"
              preload={index === 0}
              loading={index === 0 ? undefined : "eager"}
              placeholder={index === 0 ? "blur" : "empty"}
              blurDataURL={index === 0 ? "data:image/jpeg;base64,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" : undefined}
              onLoad={() => {
                if (index === 0) setFirstSlideReady(true);
              }}
              className={`object-cover transition-opacity duration-300 ${
                slide === index ? "opacity-100" : "opacity-0"
              }`}
            />
          ))}
        </div>

        <div className="absolute inset-0 bg-black/40" />

        <div className="relative z-10 flex flex-col items-center">

        <h2 className="text-6xl md:text-9xl font-bold tracking-tighter">
          casadrew*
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

        </div>

        <button
          onClick={() => setPaused(prev => !prev)}
          className="absolute bottom-6 right-6 z-10 border border-white px-4 py-2 text-xs uppercase"
        >
          {paused ? "Play" : "Pause"}
        </button>

      </section>

      <section id="work" className="px-8 py-24">

        <h2 className="text-4xl font-bold mb-10">
          Selected Work
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">

          {workImages.map((image) => (
            <a
              key={image}
              href={`/work/${image.replace(/\.jpeg$/, "")}`}
              className="relative block aspect-[3/4] overflow-hidden cursor-pointer"
            >
              <Image
                src={`/images/work/${image}`}
                alt="casadrew* photography"
                fill
                sizes="(max-width: 767px) 100vw, 33vw"
                className="object-cover"
              />
            </a>
          ))}

        </div>
      </section>

      <section id="shop" className="bg-neutral-100 px-8 py-24">

        <div className="grid md:grid-cols-2 items-center gap-12 max-w-6xl mx-auto">

          <Image
            src="/images/magazine/magazine-vol1.jpeg"
            alt="casadrew* Mag Vol 1"
            width={2048}
            height={1357}
            className="w-full h-auto"
          />

          <div>

            <p className="uppercase tracking-widest text-sm">
              Latest Release
            </p>

            <h2 className="text-5xl font-bold mt-4">
              casadrew* Mag Vol 1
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

              <h2 className="text-3xl font-bold">
                Your Cart
              </h2>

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
                    alt="casadrew* Mag Vol 1"
                    width={2048}
                    height={1357}
                    unoptimized
                    className="w-24 h-32 object-cover"
                  />

                  <div>

                    <h3 className="font-bold">
                      casadrew* Mag Vol 1
                    </h3>

                    <p className="mt-2">
                      ${price.toFixed(2)} CAD
                    </p>

                    <div className="flex items-center gap-4 mt-4">

                      <button
                        onClick={() =>
                          setQuantity(prev => Math.max(prev - 1, 0))
                        }
                        disabled={loading}
                        className="border px-3 py-1"
                      >
                        -
                      </button>

                      <span>{quantity}</span>

                      <button
                        onClick={() =>
                          setQuantity(prev => Math.min(prev + 1, 20))
                        }
                        disabled={loading || quantity === 20}
                        className="border px-3 py-1"
                      >
                        +
                      </button>

                    </div>
                  </div>
                </div>

                <div className="mt-6">

                  <label>
                    Delivery Method

                    <select
                      className="w-full border p-3 mt-2"
                      value={deliveryMethod}
                      onChange={e => setDeliveryMethod(e.target.value)}
                      disabled={loading}
                    >
                      <option value="pickup">
                        Local Pickup - Free
                      </option>

                      <option value="shipping">
                        Worldwide Shipping - $15 CAD
                      </option>
                    </select>

                  </label>
                </div>

                <div className="flex justify-between mt-8 font-bold">

                  <span>Total</span>

                  <span>
                    ${(price * quantity + (
                      deliveryMethod === "shipping" ? 15 : 0
                    )).toFixed(2)} CAD
                  </span>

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

        <h2 className="text-4xl font-bold mb-6">
          About casadrew*
        </h2>

        <div className="space-y-6 text-lg leading-relaxed max-w-3xl">

          <p>
            the name “casa drew” came from my friend Timi, who coined
            the name. translating to “drew’s house” from her lingo,
            and not regular spanish, it became the name given to
            the spot where food was made, ideas were shared and a
            place for all my friends to be themselves, unapologetically.
          </p>

          <p>
            real emotions were shared and real life was lived at
            casa drew. this coffee table lookbook is to show what
            it’s like when everyone else lives in the moment before
            they see the flash go off.
          </p>

          <p className="italic">
            welcome, mi casa es su casa, or something like that
          </p>

        </div>
      </section>

      <section id="contact" className="bg-black text-white px-8 py-20">

        <h2 className="text-4xl font-bold mb-6">
          Contact
        </h2>

        <div className="flex flex-col gap-4">

          <a
            href="mailto:jadenmnsry@gmail.com"
            className="underline"
          >
            jadenmnsry@gmail.com
          </a>

          <a
            href="https://www.instagram.com/drewsfilmcamera/"
            target="_blank"
            rel="noopener noreferrer"
            className="underline"
          >
            Instagram — @drewsfilmcamera
          </a>

        </div>
      </section>

      <footer className="bg-black text-white border-t border-neutral-700 p-6 text-center">

        <p>© 2026 casadrew*</p>

        <a
          href="/admin/login"
          className="inline-block mt-4 text-sm text-gray-400 hover:text-white"
        >
          Admin Login
        </a>

      </footer>

    </main>
  );
}