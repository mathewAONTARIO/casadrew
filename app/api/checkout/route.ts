import Stripe from "stripe";

export async function POST() {
  try {
    const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);

    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      line_items: [
        {
          price_data: {
            currency: "cad",
            product_data: {
              name: "CasaDrew Mag Vol 1",
            },
            unit_amount: 2500,
          },
          quantity: 1,
        },
      ],
      success_url: "http://localhost:3000/success",
      cancel_url: "http://localhost:3000/#shop",
    });

    return Response.json({ url: session.url });
  } catch (error) {
    console.error(error);

    return Response.json(
      { message: "Checkout failed" },
      { status: 500 }
    );
  }
}