"use client";

export default function Home() {
  async function checkout() {
    const res = await fetch("/api/checkout", {
      method: "POST",
    });

    const data = await res.json();

    if (data.url) {
      window.location.href = data.url;
    } else {
      alert("Checkout failed. Please try again.");
    }
  }

  return (
    <main className="min-h-screen bg-white text-black">

      <nav className="flex flex-wrap justify-between items-center p-6 border-b gap-4">
        <h1 className="text-2xl font-bold">MASSYMILLIANO</h1>

        <div className="flex gap-6">
          <a href="#work">Work</a>
          <a href="#shop">Shop</a>
          <a href="#about">About</a>
          <a href="#contact">Contact</a>
        </div>
      </nav>

      <section className="text-center py-32 px-6">
        <h2 className="text-5xl md:text-6xl font-bold">
          MASSYMILLIANO
        </h2>

        <p className="mt-4">Give me GTA nau</p>

        <a href="#work" className="inline-block bg-black text-white px-6 py-3 mt-6">
          View Work
        </a>
      </section>

      <section id="work" className="p-10">
        <h2 className="text-3xl font-bold mb-8">Selected Work</h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-gray-200 h-80"></div>
          <div className="bg-gray-200 h-80"></div>
          <div className="bg-gray-200 h-80"></div>
        </div>
      </section>

      <section id="shop" className="p-10 bg-gray-100">
        <h2 className="text-3xl font-bold mb-8">Shop</h2>

        <div className="max-w-sm">
          <div className="bg-gray-300 h-96"></div>

          <h3 className="text-xl font-bold mt-4">Magazine Issue 01</h3>
          <p className="mt-2">$25.00 CAD</p>

          <button
            onClick={checkout}
            className="bg-black text-white px-6 py-3 mt-4"
          >
            Buy Magazine
          </button>
        </div>
      </section>

      <section id="about" className="p-10">
        <h2 className="text-3xl font-bold mb-4">About</h2>
        <p>More about Massymilliano coming soon.</p>
      </section>

      <section id="contact" className="p-10 bg-gray-100">
        <h2 className="text-3xl font-bold mb-4">Contact</h2>
        <p>For inquiries and collaborations.</p>
      </section>

      <footer className="bg-black text-white text-center p-6">
        <p>© 2026 Massymilliano</p>
      </footer>

    </main>
  );
}