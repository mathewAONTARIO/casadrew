import { Resend } from "resend";
import { getMongoClient, withMongo } from "@/lib/mongodb";

type EmailType = "confirmed" | "ready" | "shipped";

type EmailOrder = {
  _id: string;
  email?: string | null;
  name?: string | null;
  product?: string | null;
  quantity?: number | null;
  amount?: number | null;
  currency?: string | null;
  deliveryMethod?: string;
  trackingNumber?: string;
};

type EmailRecord = {
  _id: string;
  to: string;
  subject: string;
  text: string;
  sentAt?: Date;
  resendId?: string;
};

export async function sendOrderEmail(
  order: EmailOrder,
  type: EmailType
) {
  return withMongo(async () => {
  if (!order.email) return;

  const resend = new Resend(process.env.RESEND_API_KEY);

  const name = order.name || "there";
  const product = order.product || "casadrew* Mag Vol 1";

  const total = new Intl.NumberFormat("en-CA", {
    style: "currency",
    currency: (order.currency || "cad").toUpperCase(),
  }).format((order.amount ?? 0) / 100);

  let subject = "";
  let text = "";

  if (type === "confirmed") {
    subject = "casadrew* — Order Confirmed";

    text = `
Hey ${name},

Thank you for supporting casadrew*.

Your order has been confirmed.

Product: ${product}
Quantity: ${order.quantity ?? 1}
Total paid: ${total}

${
  order.deliveryMethod === "pickup"
    ? "We'll email you when your order is ready for pickup."
    : "We'll email you when your order has been shipped."
}

Welcome, mi casa es su casa.

casadrew*
`;
  }

  if (type === "ready") {
    subject = "casadrew* — Your Order Is Ready";

    text = `
Hey ${name},

Your ${product} is ready for pickup!

${
  process.env.PICKUP_INSTRUCTIONS ||
  "Please reply to this email to arrange your pickup."
}

See you soon.

casadrew*
`;
  }

  if (type === "shipped") {
    subject = "casadrew* — Your Order Has Shipped";

    text = `
Hey ${name},

Your ${product} is officially on its way!

${
  order.trackingNumber
    ? `Tracking number: ${order.trackingNumber}`
    : ""
}

Thank you for supporting casadrew*.

Enjoy your magazine!

casadrew*
`;
  }

  const emailId = `${order._id}-${type}`;

  const emails = (await getMongoClient())
    .db("massymilliano")
    .collection<EmailRecord>("orderEmails");

  await emails.updateOne(
    { _id: emailId },
    {
      $setOnInsert: {
        to: order.email,
        subject,
        text,
      },
    },
    { upsert: true }
  );

  const record = await emails.findOne({ _id: emailId });

  if (!record || record.sentAt) return;

  const from = process.env.EMAIL_FROM;

  if (!from) {
    throw new Error("EMAIL_FROM is missing");
  }

  const { data, error } = await resend.emails.send(
    {
      from,
      to: record.to,
      subject: record.subject,
      text: record.text,
      replyTo: "casadrewsupport@gmail.com",
    },
    {
      idempotencyKey: emailId,casadrewsupport@gmail.com
    }
  );

  if (error) {
    throw new Error(error.message);
  }

  await emails.updateOne(
    { _id: emailId },
    {
      $set: {
        sentAt: new Date(),
        resendId: data?.id,
      },
    }
  );
  });
}