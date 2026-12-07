import Stripe from "stripe";
import { getMongoClient, withMongo } from "@/lib/mongodb";
import { sendOrderEmail } from "@/lib/email";

export async function POST(req: Request) {
  return withMongo(async () => {
    const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);
    const body = await req.text();
    const signature = req.headers.get("stripe-signature");

    if (!signature) {
      return Response.json(
        { message: "Missing signature" },
        { status: 400 }
      );
    }

    let event: Stripe.Event;

    try {
      event = stripe.webhooks.constructEvent(
        body,
        signature,
        process.env.STRIPE_WEBHOOK_SECRET!
      );
    } catch {
      return Response.json(
        { message: "Invalid signature" },
        { status: 400 }
      );
    }

    try {
      if (
        event.type === "checkout.session.completed" ||
        event.type === "checkout.session.async_payment_succeeded"
      ) {
        const session = event.data.object;

        if (session.payment_status === "paid") {
          const items = await stripe.checkout.sessions.listLineItems(
            session.id,
            { limit: 100 }
          );

          const products = items.data.map((item) => ({
            name: item.description || "Unknown product",
            quantity: item.quantity ?? 1,
            amount: item.amount_total,
          }));

          const shippingDetails =
            session.collected_information?.shipping_details ?? null;

          const deliveryMethod =
            session.metadata?.deliveryMethod ??
            (shippingDetails ? "shipping" : "unknown");

          const order = {
            product: products
              .map((item) => `${item.name} × ${item.quantity}`)
              .join(", "),

            quantity: products.reduce(
              (total, item) => total + item.quantity,
              0
            ),

            items: products,

            name: session.customer_details?.name,
            email: session.customer_details?.email,

            deliveryMethod,

            shipping: shippingDetails,
            shippingFee: session.total_details?.amount_shipping ?? 0,

            subtotal: session.amount_subtotal,
            amount: session.amount_total,
            currency: session.currency,

            status: "paid",
          };

          await (await getMongoClient())
            .db(process.env.MONGODB_DB || "massymilliano")
            .collection<
              typeof order & {
                _id: string;
                createdAt: Date;
                shippingStatus: string;
              }
            >("orders")
            .updateOne(
              { _id: session.id },
              {
                $set: order,
                $setOnInsert: {
                  createdAt: new Date(),
                  shippingStatus: "pending",
                },
              },
              { upsert: true }
            );

          const emailOrder = {
            _id: session.id,
            ...order,
          };

          // Do not send emails during local database testing.
          if (process.env.MONGODB_DB !== "casadrew_test") {
            await sendOrderEmail(emailOrder, "confirmed");

            if (event.livemode) {
              await sendOrderEmail(emailOrder, "new-order");
            }
          } else {
            console.log("Test order saved. Emails skipped.");
          }
        }
      }

      return Response.json({ received: true });
    } catch (error) {
      console.error("Order processing failed:", error);

      return Response.json(
        { message: "Order processing failed" },
        { status: 500 }
      );
    }
  });
}