import Stripe from "stripe";
import { products } from "@/lib/products";

export async function POST(req: Request) {
  try {
    const { items, quantity, deliveryMethod } = await req.json();

    const cart = items ?? [
      { id: "magazine-vol1", quantity },
    ];

    if (!Array.isArray(cart) || cart.length === 0 || cart.length > 13) {
      return Response.json(
        { message: "Invalid cart" },
        { status: 400 }
      );
    }

    if (deliveryMethod !== "pickup" && deliveryMethod !== "shipping") {
      return Response.json(
        { message: "Invalid delivery method" },
        { status: 400 }
      );
    }

    const lineItems: Stripe.Checkout.SessionCreateParams.LineItem[] = [];
    const seen = new Set<string>();

    for (const item of cart) {
      const product = products.find(p => p.id === item?.id);

      if (
        !product ||
        seen.has(product.id) ||
        !Number.isInteger(item.quantity) ||
        item.quantity < 1 ||
        item.quantity > 20
      ) {
        return Response.json(
          { message: "Invalid product or quantity" },
          { status: 400 }
        );
      }

      seen.add(product.id);

      lineItems.push({
        price_data: {
          currency: "cad",
          product_data: {
            name: product.name,
          },
          unit_amount: product.price,
        },
        quantity: item.quantity,
      });
    }

    const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);

    const appUrl = process.env.APP_URL || "http://localhost:3000";

    const options: Stripe.Checkout.SessionCreateParams = {
      mode: "payment",

      line_items: lineItems,

      metadata: {
        deliveryMethod,
      },

      success_url: `${appUrl}/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${appUrl}/#shop`,
    };

    if (deliveryMethod === "shipping") {
      options.shipping_address_collection = {
        allowed_countries: [
          "AC", "AD", "AE", "AF", "AG", "AI", "AL", "AM",
          "AO", "AQ", "AR", "AT", "AU", "AW", "AX", "AZ",
          "BA", "BB", "BD", "BE", "BF", "BG", "BH", "BI",
          "BJ", "BL", "BM", "BN", "BO", "BQ", "BR", "BS",
          "BT", "BV", "BW", "BY", "BZ", "CA", "CD", "CF",
          "CG", "CH", "CI", "CK", "CL", "CM", "CN", "CO",
          "CR", "CV", "CW", "CY", "CZ", "DE", "DJ", "DK",
          "DM", "DO", "DZ", "EC", "EE", "EG", "EH", "ER",
          "ES", "ET", "FI", "FJ", "FK", "FO", "FR", "GA",
          "GB", "GD", "GE", "GF", "GG", "GH", "GI", "GL",
          "GM", "GN", "GP", "GQ", "GR", "GS", "GT", "GU",
          "GW", "GY", "HK", "HN", "HR", "HT", "HU", "ID",
          "IE", "IL", "IM", "IN", "IO", "IQ", "IS", "IT",
          "JE", "JM", "JO", "JP", "KE", "KG", "KH", "KI",
          "KM", "KN", "KR", "KW", "KY", "KZ", "LA", "LB",
          "LC", "LI", "LK", "LR", "LS", "LT", "LU", "LV",
          "LY", "MA", "MC", "MD", "ME", "MF", "MG", "MK",
          "ML", "MM", "MN", "MO", "MQ", "MR", "MS", "MT",
          "MU", "MV", "MW", "MX", "MY", "MZ", "NA", "NC",
          "NE", "NG", "NI", "NL", "NO", "NP", "NR", "NU",
          "NZ", "OM", "PA", "PE", "PF", "PG", "PH", "PK",
          "PL", "PM", "PN", "PR", "PS", "PT", "PY", "QA",
          "RE", "RO", "RS", "RU", "RW", "SA", "SB", "SC",
          "SD", "SE", "SG", "SH", "SI", "SJ", "SK", "SL",
          "SM", "SN", "SO", "SR", "SS", "ST", "SV", "SX",
          "SZ", "TA", "TC", "TD", "TF", "TG", "TH", "TJ",
          "TK", "TL", "TM", "TN", "TO", "TR", "TT", "TV",
          "TW", "TZ", "UA", "UG", "US", "UY", "UZ", "VA",
          "VC", "VE", "VG", "VN", "VU", "WF", "WS", "XK",
          "YE", "YT", "ZA", "ZM", "ZW",
        ],
      };

      options.shipping_options = [
        {
          shipping_rate_data: {
            type: "fixed_amount",
            display_name: "Worldwide Shipping",
            fixed_amount: {
              amount: 1500,
              currency: "cad",
            },
          },
        },
      ];
    }

    const session = await stripe.checkout.sessions.create(options);

    return Response.json({ url: session.url });

  } catch (error) {
    console.error(error);

    return Response.json(
      { message: "Checkout failed" },
      { status: 500 }
    );
  }
}