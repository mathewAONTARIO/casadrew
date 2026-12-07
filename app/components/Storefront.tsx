"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { magazine, prints, products } from "@/lib/products";
import {
  FiMail,
  FiInstagram,
  FiShoppingBag,
  FiChevronDown,
} from "react-icons/fi";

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

type StorefrontProps = {
  view: "home" | "magazine" | "prints";
};

export default function Storefront({ view }: StorefrontProps) {
  const [slide, setSlide] = useState(0);
  const [firstSlideReady, setFirstSlideReady] = useState(false);
  const [readyImages, setReadyImages] = useState<number[]>([]);
  const [failedImages, setFailedImages] = useState<number[]>([]);
  const [paused, setPaused] = useState(false);

  const [cart, setCart] = useState<Record<string, number>>({});
  const [deliveryMethod, setDeliveryMethod] = useState("pickup");
  const [cartLoaded, setCartLoaded] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [shopOpen, setShopOpen] = useState(false);

  const [selectedPrint, setSelectedPrint] =
    useState<(typeof prints)[number] | null>(null);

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
    if (view !== "home") return;
    if (nextSlide === undefined) return;
    if (!readyImages.includes(nextSlide)) return;

    const currentFailed = failedImages.includes(slide);

    if (!currentFailed && (paused || !firstSlideReady)) return;

    const timer = setTimeout(() => {
      setSlide(nextSlide);
      setFirstSlideReady(true);
    }, currentFailed ? 0 : 1000);

    return () => clearTimeout(timer);
  }, [
    view,
    paused,
    firstSlideReady,
    slide,
    nextSlide,
    readyImages,
    failedImages,
  ]);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("casadrew_cart_v2");

      if (saved) {
        const parsed = JSON.parse(saved);
        const restored: Record<string, number> = {};

        for (const product of products) {
          const count = parsed?.[product.id];

          if (Number.isInteger(count) && count > 0) {
            restored[product.id] = Math.min(count, 20);
          }
        }

        setCart(restored);
      } else {
        const oldQuantity = Number(
          localStorage.getItem("casadrew_cart")
        );

        if (Number.isInteger(oldQuantity) && oldQuantity > 0) {
          setCart({
            [magazine.id]: Math.min(oldQuantity, 20),
          });
        }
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
        localStorage.setItem(
          "casadrew_cart_v2",
          JSON.stringify(cart)
        );

        localStorage.removeItem("casadrew_cart");
        localStorage.setItem("casadrew_delivery", deliveryMethod);
      } catch {}
    }
  }, [cart, deliveryMethod, cartLoaded]);

  useEffect(() => {
    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setSelectedPrint(null);
        setCartOpen(false);
        setShopOpen(false);
      }
    }

    window.addEventListener("keydown", closeOnEscape);

    return () => {
      window.removeEventListener("keydown", closeOnEscape);
    };
  }, []);

  const price = magazine.price / 100;

  const cartItems = products
    .filter(product => (cart[product.id] ?? 0) > 0)
    .map(product => ({
      ...product,
      quantity: cart[product.id],
    }));

  const quantity = cartItems.reduce(
    (total, item) => total + item.quantity,
    0
  );

  const subtotal = cartItems.reduce(
    (total, item) => total + item.price * item.quantity,
    0
  );

  function changeQuantity(id: string, change: number) {
    setCart(previous => {
      const next = { ...previous };

      const count = Math.max(
        0,
        Math.min((next[id] ?? 0) + change, 20)
      );

      if (count === 0) {
        delete next[id];
      } else {
        next[id] = count;
      }

      return next;
    });
  }

  function addToCart(id: string) {
    changeQuantity(id, 1);
    setSelectedPrint(null);
    setShopOpen(false);
    setCartOpen(true);
  }

  async function checkout() {
    setLoading(true);

    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          items: cartItems.map(({ id, quantity }) => ({
            id,
            quantity,
          })),
          deliveryMethod,
        }),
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
    <main className="min-h-screen flex flex-col bg-white text-black">

      <nav className="sticky top-0 flex items-center justify-between gap-3 px-4 md:px-10 py-4 border-b bg-white z-30">

        <a href="/" aria-label="casadrew home">
          <h1 className="text-5xl md:text-8xl font-bold leading-none">
            *
          </h1>
        </a>

        <div className="flex items-center gap-2 sm:gap-4 md:gap-8 text-[11px] md:text-sm uppercase">

          <a href="/#work" onClick={() => setShopOpen(false)}>
            Work
          </a>

          <div className="relative">

            <button
              onClick={() => setShopOpen(prev => !prev)}
              aria-expanded={shopOpen}
              aria-controls="shop-navigation"
              className="flex items-center gap-1 uppercase"
            >
              Shop

              <FiChevronDown
                size={14}
                className={`transition-transform ${
                  shopOpen ? "rotate-180" : ""
                }`}
              />

            </button>

            {shopOpen && (
              <div
                id="shop-navigation"
                className="absolute top-full left-0 mt-5 w-40 bg-white border border-neutral-200 shadow-lg"
              >

                <a
                  href="/shop/magazine"
                  onClick={() => setShopOpen(false)}
                  className={`block px-5 py-4 hover:bg-neutral-100 ${
                    view === "magazine" ? "bg-neutral-100" : ""
                  }`}
                >
                  Magazine
                </a>

                <a
                  href="/shop/prints"
                  onClick={() => setShopOpen(false)}
                  className={`block px-5 py-4 border-t border-neutral-200 hover:bg-neutral-100 ${
                    view === "prints" ? "bg-neutral-100" : ""
                  }`}
                >
                  Prints
                </a>

              </div>
            )}

          </div>

          <a href="/#about" onClick={() => setShopOpen(false)}>
            About
          </a>

          <a href="/#contact" onClick={() => setShopOpen(false)}>
            Contact
          </a>

          <button
            onClick={() => {
              setShopOpen(false);
              setCartOpen(true);
            }}
            aria-label={`Shopping cart, ${quantity} items`}
            className="flex items-center gap-1"
          >
            <FiShoppingBag size={22} />
            <span>{quantity}</span>
          </button>

        </div>

      </nav>

      {shopOpen && (
        <div
          className="fixed inset-0 z-20"
          onClick={() => setShopOpen(false)}
          aria-hidden="true"
        />
      )}

      {view === "home" && (
        <>

          <section className="relative min-h-[85vh] overflow-hidden bg-neutral-900 text-white flex flex-col items-center justify-center text-center px-6">

            <div className="absolute inset-0" aria-hidden="true">

              {slides.map((image, index) => (
                [
                  slide,
                  nextSlide,
                  (slide + 2) % slides.length,
                  (slide - 1 + slides.length) % slides.length,
                ].includes(index) && (
                  <Image
                    key={image}
                    src={image}
                    alt=""
                    fill
                    sizes="100vw"
                    preload={index === 0}
                    loading={index === 0 ? undefined : "eager"}
                    onLoad={() => {
                      setReadyImages(previous =>
                        previous.includes(index)
                          ? previous
                          : [...previous, index]
                      );

                      if (index === slide) {
                        setFirstSlideReady(true);
                      }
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

          <section
            id="work"
            className="scroll-mt-24 md:scroll-mt-36 px-4 md:px-8 py-16 md:py-24"
          >

            <h2 className="text-4xl font-bold mb-8 md:mb-10">
              Selected Work
            </h2>

            <div className="grid grid-cols-2 md:grid-cols-3 gap-3 md:gap-4">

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
                    sizes="(max-width: 767px) 50vw, 33vw"
                    className="object-cover"
                  />

                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-black/10 transition-colors group-hover:bg-black/25"
                  />

                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-1 md:gap-2 text-white"
                  >

                    <span className="text-4xl md:text-7xl font-bold leading-none font-[family-name:var(--font-logo)] drop-shadow-lg transition-transform duration-500 motion-reduce:transition-none group-hover:rotate-90 group-focus-visible:rotate-90">
                      *
                    </span>

                    <span className="rounded-sm bg-black/60 px-2 py-1 text-[9px] md:text-[11px] uppercase tracking-widest">
                      View Gallery
                    </span>

                  </div>

                </Link>
              ))}

            </div>

          </section>

          <section className="bg-neutral-100 px-6 md:px-12 py-16 md:py-24 text-center">

            <p className="text-xs uppercase tracking-[0.3em] mb-4">
              casadrew* collection
            </p>

            <h2 className="text-5xl md:text-6xl font-bold mb-8">
              Shop
            </h2>

            <div className="grid grid-cols-2 gap-4 max-w-4xl mx-auto">

              <a
                href="/shop/magazine"
                className="block bg-white p-4 md:p-8 group"
              >

                <div className="relative aspect-[4/3] overflow-hidden">

                  <Image
                    src={magazine.image}
                    alt={magazine.name}
                    fill
                    sizes="50vw"
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                  />

                </div>

                <h3 className="text-xl md:text-3xl font-bold mt-5">
                  Magazine
                </h3>

                <p className="text-xs uppercase tracking-widest mt-3">
                  Explore →
                </p>

              </a>

              <a
                href="/shop/prints"
                className="block bg-white p-4 md:p-8 group"
              >

                <div className="relative aspect-[4/3] overflow-hidden">

                  <Image
                    src="/images/prints/shibuya.jpeg"
                    alt="casadrew* prints"
                    fill
                    sizes="50vw"
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                  />

                </div>

                <h3 className="text-xl md:text-3xl font-bold mt-5">
                  Prints
                </h3>

                <p className="text-xs uppercase tracking-widest mt-3">
                  Explore →
                </p>

              </a>

            </div>

          </section>

          <section
            id="about"
            className="scroll-mt-24 md:scroll-mt-36 px-8 py-24"
          >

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

          <section
            id="contact"
            className="scroll-mt-24 md:scroll-mt-36 bg-black text-white px-8 py-20"
          >

            <h2 className="text-4xl font-bold mb-6">
              Contact
            </h2>

            <div className="flex flex-col gap-4">

              <a
                href="mailto:casadrewsupport@gmail.com"
                className="flex items-center gap-3 underline w-fit"
              >
                <FiMail size={22} className="shrink-0" />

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
                <FiInstagram size={22} className="shrink-0" />

                <span>
                  Instagram — @drewsfilmcamera
                </span>
              </a>

            </div>

          </section>

        </>
      )}

      {view === "magazine" && (
        <section className="flex-1 bg-neutral-100 md:py-20">

          <div className="grid md:grid-cols-[1.8fr_1fr] items-center gap-0 md:gap-12 max-w-[1600px] mx-auto md:px-10">

            <div className="relative w-full">

              <Image
                src={magazine.image}
                alt={magazine.name}
                width={2048}
                height={1357}
                sizes="(max-width: 767px) 100vw, 65vw"
                className="w-full h-auto md:shadow-xl"
                preload
              />

            </div>

            <div className="px-6 py-10 md:px-0 md:py-0">

              <p className="uppercase tracking-[0.3em] text-xs">
                Latest Release
              </p>

              <h2 className="text-5xl lg:text-6xl font-bold mt-5 leading-tight">
                casadrew*
                <br />
                Mag Vol 1
              </h2>

              <p className="text-xl mt-6">
                ${price.toFixed(2)} CAD
              </p>

              <button
                onClick={() => addToCart(magazine.id)}
                disabled={
                  loading ||
                  !cartLoaded ||
                  (cart[magazine.id] ?? 0) >= 20
                }
                className="w-full md:w-auto bg-black text-white px-12 py-4 mt-8 hover:bg-neutral-800 disabled:opacity-30"
              >
                Add to Cart
              </button>

            </div>

          </div>

        </section>
      )}

      {view === "prints" && (
        <section className="flex-1 bg-white px-4 md:px-10 py-12 md:py-20">

          <div className="max-w-[1500px] mx-auto">

            <div className="mb-12 text-center">

              <p className="text-xs uppercase tracking-[0.3em] mb-4">
                casadrew* collection
              </p>

              <h2 className="text-5xl md:text-6xl font-bold">
                Prints
              </h2>

            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-3 md:gap-x-5 gap-y-10">

              {prints.map(print => (
                <article key={print.id}>

                  <div className="relative aspect-[3/4] bg-[#f3f0e9]">

                    <button
                      onClick={() => setSelectedPrint(print)}
                      aria-label={`View ${print.name}`}
                      className="absolute inset-0 flex items-center justify-center group"
                    >

                      <div className="relative w-[72%] aspect-[3/4] shadow-[0_8px_18px_rgba(0,0,0,0.18)] overflow-hidden">

                        <Image
                          src={print.image}
                          alt={print.name}
                          fill
                          sizes="(max-width: 1023px) 40vw, 20vw"
                          className="object-cover transition-transform duration-500 group-hover:scale-105 motion-reduce:transition-none"
                        />

                      </div>

                    </button>

                    <button
                      onClick={() => addToCart(print.id)}
                      disabled={
                        loading ||
                        !cartLoaded ||
                        (cart[print.id] ?? 0) >= 20
                      }
                      aria-label={`Add ${print.name} to cart`}
                      className="absolute bottom-3 right-3 md:bottom-4 md:right-4 p-2 hover:bg-white/70 transition-colors disabled:opacity-30"
                    >
                      <FiShoppingBag size={24} />
                    </button>

                  </div>

                  <div className="px-1 py-4">

                    <h3 className="text-base md:text-xl font-bold">
                      {print.name}
                    </h3>

                    <p className="text-sm mt-1">
                      ${(print.price / 100).toFixed(2)} CAD
                    </p>

                  </div>

                </article>
              ))}

            </div>

          </div>

        </section>
      )}

      {selectedPrint && (
        <div
          className="fixed inset-0 z-[60] bg-black/70 flex items-center justify-center p-4"
          onClick={() => setSelectedPrint(null)}
        >

          <div
            role="dialog"
            aria-modal="true"
            aria-label={selectedPrint.name}
            className="relative bg-white w-full max-w-4xl max-h-[90vh] overflow-y-auto p-5 md:p-8"
            onClick={event => event.stopPropagation()}
          >

            <button
              onClick={() => setSelectedPrint(null)}
              aria-label="Close print"
              className="absolute top-3 right-4 text-3xl z-10"
            >
              ×
            </button>

            <div className="grid md:grid-cols-2 gap-8 items-center">

              <div className="relative aspect-[3/4] bg-[#f3f0e9]">

                <Image
                  src={selectedPrint.image}
                  alt={selectedPrint.name}
                  fill
                  sizes="(max-width: 767px) 90vw, 40vw"
                  className="object-contain"
                />

              </div>

              <div>

                <p className="text-xs uppercase tracking-widest mb-4">
                  casadrew* prints
                </p>

                <h2 className="text-3xl md:text-5xl font-bold">
                  {selectedPrint.name}
                </h2>

                <p className="text-lg mt-4">
                  ${(selectedPrint.price / 100).toFixed(2)} CAD
                </p>

                <button
                  onClick={() => addToCart(selectedPrint.id)}
                  disabled={
                    loading ||
                    !cartLoaded ||
                    (cart[selectedPrint.id] ?? 0) >= 20
                  }
                  className="w-full bg-black text-white py-4 mt-8 flex gap-3 items-center justify-center disabled:opacity-30"
                >
                  <FiShoppingBag size={20} />
                  Add to Cart
                </button>

              </div>

            </div>

          </div>

        </div>
      )}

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

                {cartItems.map(item => (
                  <div
                    key={item.id}
                    className="flex gap-4 border-b pb-6 mb-6"
                  >

                    <div className="relative w-24 h-32 shrink-0 bg-[#f3f0e9]">

                      <Image
                        src={item.image}
                        alt={item.name}
                        fill
                        sizes="96px"
                        className="object-contain"
                      />

                    </div>

                    <div>

                      <h3 className="font-bold">
                        {item.name}
                      </h3>

                      <p className="mt-2">
                        ${(item.price / 100).toFixed(2)} CAD
                      </p>

                      <div className="flex items-center gap-4 mt-4">

                        <button
                          onClick={() => changeQuantity(item.id, -1)}
                          disabled={loading}
                          className="border px-3 py-1"
                          aria-label={`Decrease ${item.name} quantity`}
                        >
                          -
                        </button>

                        <span>{item.quantity}</span>

                        <button
                          onClick={() => changeQuantity(item.id, 1)}
                          disabled={loading || item.quantity >= 20}
                          className="border px-3 py-1"
                          aria-label={`Increase ${item.name} quantity`}
                        >
                          +
                        </button>

                      </div>

                      <button
                        onClick={() =>
                          changeQuantity(item.id, -item.quantity)
                        }
                        disabled={loading}
                        className="underline mt-3 text-sm"
                      >
                        Remove
                      </button>

                    </div>

                  </div>
                ))}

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
                    ${(
                      subtotal / 100 +
                      (deliveryMethod === "shipping" ? 15 : 0)
                    ).toFixed(2)} CAD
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
                  onClick={() => setCart({})}
                  disabled={loading}
                  className="underline mt-4"
                >
                  Clear Cart
                </button>

              </>
            )}

          </div>

        </div>
      )}

      <footer className="mt-auto bg-black text-white border-t border-neutral-700 p-6 text-center">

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