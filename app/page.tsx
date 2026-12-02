"use client";

export default function Home() {
  async function checkout() {
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
      });

      const data = await res.json();

      if (!res.ok || !data.url) {
        throw new Error("Checkout failed");
      }

      window.location.href = data.url;
    } catch {
      alert("Checkout failed. Please try again.");
    }
  }

  return (
    <main className="min-h-screen bg-white text-black">

      <nav className="flex flex-wrap items-center justify-between px-8 py-6 border-b gap-4">
        <h1 className="text-3xl font-bold tracking-tight">CASADREW</h1>

        <div className="flex gap-6 text-sm uppercase">
          <a href="#work">Work</a>
          <a href="#shop">Shop</a>
          <a href="#about">About</a>
          <a href="#contact">Contact</a>
        </div>
      </nav>

      <section className="min-h-[85vh] bg-neutral-900 text-white flex flex-col items-center justify-center text-center px-6">
        <h2 className="text-6xl md:text-9xl font-bold tracking-tighter">
          CASADREW
        </h2>

        <p className="mt-6 tracking-widest uppercase">
          God is great
        </p>

        <a href="#work" className="border border-white px-8 py-3 mt-10 hover:bg-white hover:text-black transition">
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

          <div className="bg-neutral-300 aspect-[3/4]"></div>

          <div>
            <p className="uppercase tracking-widest text-sm">Latest Release</p>

            <h2 className="text-5xl font-bold mt-4">
              CasaDrew Mag Vol 1
            </h2>

            <p className="text-xl mt-6">$25.00 CAD</p>

            <button
              onClick={checkout}
              className="bg-black text-white px-10 py-4 mt-8"
            >
              Buy Magazine
            </button>
          </div>

        </div>
      </section>

      <section id="about" className="px-8 py-24">
        <h2 className="text-4xl font-bold mb-6">About CasaDrew</h2>
        <p>waiting for andrew to send pics.</p>
      </section>

      <section id="contact" className="bg-black text-white px-8 py-20">
        <h2 className="text-4xl font-bold mb-6">Contact</h2>
        <p>idk yet.</p>
      </section>

      <footer className="bg-black text-white border-t border-neutral-700 p-6 text-center">
        © 2026 CasaDrew
      </footer>

    </main>
  );
}