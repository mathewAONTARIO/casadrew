export const dynamic = "force-dynamic";

export async function GET() {
  const res = await fetch("https://api.ipify.org?format=json", {
    cache: "no-store",
  });

  console.info("Outbound IP:", await res.text());

  return Response.json({ message: "Check Netlify logs" });
}
