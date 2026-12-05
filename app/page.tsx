"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { FiMail, FiInstagram } from "react-icons/fi";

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
  "/images/slideshow/IMG_9246.JPEG",
];

const firstSlideBlur =
  "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAsICAoIBwsKCQoNDAsNERwSEQ8PESIZGhQcKSQrKigkJyctMkA3LTA9MCcnOEw5PUNFSElIKzZPVU5GVEBHSEX/2wBDAQwNDREPESESEiFFLicuRUVFRUVFRUVFRUVFRUVFRUVFRUVFRUVFRUVFRUVFRUVFRUVFRUVFRUVFRUVFRUVFRUVFRUX/wAARCAAQAAsDASIAAhEBAxEB/8QAFgABAQEAAAAAAAAAAAAAAAAABwQF/8QAIBAAAgICAQUBAAAAAAAAAAAAAQIDBAURABIhMWGBUf/EABUBAQEAAAAAAAAAAAAAAAAAAAEC/8QAGBEBAAMBAAAAAAAAAAAAAAAAAQACIRH/2gAMAwEAAhEDEQA/AJKWZqXal4Y+ARTxxRRxE9mbR0B6Pr95v4Svbt4etM8glZ1JLyE9ROz54Y4nIqtWSlHVZ7U8ilZE7nQIOtfN8VMBcKYWsLKmOYhmdWHSQSxPj7yKnMjdHZ//2Q==";

export default function Home() {
  const [slide, setSlide] = useState(0);
  const [firstSlideReady, setFirstSlideReady] = useState(false);
  const [readyImages, setReadyImages] = useState<number[]>([]);
  const [failedImages, setFailedImages] = useState<number[]>([]);
  const [paused, setPaused] = useState(false);

  const [quantity, setQuantity] = useState(0);
  const [deliveryMethod, setDeliveryMethod] = useState("pickup");
  const [cartLoaded, setCartLoaded] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const navigation = performance.getEntriesByType(
      "navigation"
    )[0] as PerformanceNavigationTiming;

    if (navigation?.type !== "reload") return;

    window.history.scrollRestoration = "manual";

    window.history.replaceState(
      window.history.state,
      "",
      window.location.pathname + window.location.search
    );

    const resetScroll = () => {
      window.scrollTo({ top: 0, behavior: "instant" });
    };

    resetScroll();

    const frame = requestAnimationFrame(resetScroll);

    window.addEventListener("load", resetScroll, { once: true });

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("load", resetScroll);
    };
  }, []);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setPaused(true);
    }
  }, []);

  const nextSlide = Array.from(
    { length: slides.length - 1 },
    (_, offset) => (slide + offset + 1) % slides.length
  ).find(index => !failedImages.includes(index));

  useEffect(() => {
    if (nextSlide === undefined) return;
    if (!readyImages.includes(nextSlide)) return;

    const currentFailed = failedImages.includes(slide);

    if (!currentFailed && (paused || !firstSlideReady)) return;

    const timer = setTimeout(() => {
      setSlide(nextSlide);
      setFirstSlideReady(true);
    }, currentFailed ? 0 : 1000);

    return () => clearTimeout(timer);
  }, [paused, firstSlideReady, slide, nextSlide, readyImages, failedImages]);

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
              nextSlide,
              (slide + 2) % slides.length,
              (slide - 1 + slides.length) % slides.length
            ].includes(index) && (
              <Image
                key={image}
                src={image}
                alt=""
                fill
                sizes="100vw"
                preload={index === 0}
                loading={index === 0 ? undefined : "eager"}
                placeholder={index === 0 ? "blur" : "empty"}
                blurDataURL={index === 0 ? firstSlideBlur : undefined}
                onLoad={() => {
                  setReadyImages(previous =>
                    previous.includes(index)
                      ? previous
                      : [...previous, index]
                  );

                  if (index === slide) setFirstSlideReady(true);
                }}
                onError={() => {
                  setFailedImages(previous =>
                    previous.includes(index)
                      ? previous
                      : [...previous, index]
                  );
                }}
                className={`object-cover transition-opacity duration-300 ${
                  slide === index ? "opacity-100" : "opacity-0"
                }`}
              />
            )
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

          {workImages.map((image, index) => (
            <Link
              key={image}
              href={`/work/${image.replace(/\.jpeg$/, "")}`}
              aria-label={`View gallery ${index + 1}`}
              className="group relative block aspect-[3/4] overflow-hidden cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-black"
            >
              <Image
                src={`/images/work/${image}`}
                alt="casadrew* photography"
                fill
                sizes="(max-width: 767px) 100vw, 33vw"
                className="object-cover"
              />

              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-black/10 transition-colors group-hover:bg-black/25 group-focus-visible:bg-black/25"
              />

              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-2 text-white"
              >

                <span className="text-7xl font-bold leading-none font-[family-name:var(--font-logo)] drop-shadow-lg transition-transform duration-500 motion-reduce:transition-none group-hover:rotate-90 group-focus-visible:rotate-90 group-active:scale-90">
                  *
                </span>

                <span className="rounded-sm bg-black/60 px-2 py-1 text-[11px] uppercase tracking-widest">
                  View Gallery
                </span>

              </div>

            </Link>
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
            href="mailto:casadrewsupport@gmail.com"
            className="flex items-center gap-3 underline w-fit"
          >
            <FiMail
              size={22}
              className="shrink-0"
              aria-hidden="true"
            />

            <span className="break-all">
              casadrewsupport@gmail.com
            </span>
          </a>

          <a
            href="https://www.instagram.com/drewsfilmcamera/"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-3 underline w-fit"
          >
            <FiInstagram
              size={22}
              className="shrink-0"
              aria-hidden="true"
            />

            <span>
              Instagram — @drewsfilmcamera
            </span>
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