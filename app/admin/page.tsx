import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { isAdmin } from "@/lib/admin";
import { getMongoClient, withMongo } from "@/lib/mongodb";
import { sendOrderEmail } from "@/lib/email";

type SearchParams = {
  search?: string;
  method?: string;
  status?: string;
};

type Order = {
  _id: string;
  name?: string;
  email?: string;
  product?: string;
  quantity?: number;
  amount?: number;
  currency?: string;
  shippingFee?: number;
  deliveryMethod?: string;
  shippingStatus?: string;
  trackingNumber?: string;
  status?: string;
  createdAt?: Date;
  shipping?: {
    name?: string;
    address?: {
      line1?: string;
      line2?: string;
      city?: string;
      state?: string;
      postal_code?: string;
      country?: string;
    };
  } | null;
};

function getDeliveryMethod(order: Order) {
  if (order.deliveryMethod === "pickup") return "pickup";

  if (order.deliveryMethod === "shipping" || order.shipping) {
    return "shipping";
  }

  return "unknown";
}

function getOrderStatus(order: Order) {
  return order.shippingStatus?.toLowerCase() || "pending";
}

function formatMoney(amount = 0, currency = "cad") {
  return new Intl.NumberFormat("en-CA", {
    style: "currency",
    currency: currency.toUpperCase(),
  }).format(amount / 100);
}

async function logout() {
  "use server";

  const cookieStore = await cookies();
  cookieStore.delete("casadrew_admin");

  redirect("/admin/login");
}

async function updateOrder(formData: FormData) {
  "use server";
  return withMongo(async () => {

  if (!(await isAdmin())) {
    redirect("/admin/login");
  }

  const id = formData.get("id");
  const status = formData.get("status");
  const tracking = formData.get("trackingNumber");

  if (typeof id !== "string" || typeof status !== "string") {
    return;
  }

  const orders = (await getMongoClient())
    .db(process.env.MONGODB_DB || "massymilliano")
    .collection<Order>("orders");

  const order = await orders.findOne({
    _id: id,
    status: "paid",
  });

  if (!order) return;

  const method = getDeliveryMethod(order);

  const allowedStatuses =
    method === "pickup"
      ? ["pending", "ready", "collected"]
      : ["pending", "shipped", "delivered"];

  if (!allowedStatuses.includes(status)) return;

  const trackingNumber =
    method === "shipping" && typeof tracking === "string"
      ? tracking.trim().slice(0, 150)
      : order.trackingNumber || "";

  const result = await orders.updateOne(
    {
      _id: id,
      status: "paid",
      shippingStatus: order.shippingStatus ?? {
        $exists: false,
      },
    },
    {
      $set: {
        shippingStatus: status,
        trackingNumber,
      },
    }
  );

  revalidatePath("/admin");

  if (result.matchedCount === 1) {
    if (method === "pickup" && status === "ready") {
      await sendOrderEmail(order, "ready");
    }

    if (method === "shipping" && status === "shipped") {
      await sendOrderEmail({ ...order, trackingNumber }, "shipped");
    }
  }
  });
}

async function Dashboard({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  return withMongo(async () => {
  if (!(await isAdmin())) {
    redirect("/admin/login");
  }

  const params = await searchParams;

  const search =
    typeof params.search === "string"
      ? params.search.trim().toLowerCase()
      : "";

  const methodFilter =
    typeof params.method === "string"
      ? params.method
      : "all";

  const statusFilter =
    typeof params.status === "string"
      ? params.status
      : "all";

  const orders = await (await getMongoClient())
    .db(process.env.MONGODB_DB || "massymilliano")
    .collection<Order>("orders")
    .find({ status: "paid" })
    .sort({ createdAt: -1 })
    .toArray();

  const totalSales = orders
    .filter(order => order.currency === "cad")
    .reduce((sum, order) => sum + (order.amount ?? 0), 0);

  const pendingOrders = orders.filter(
    order => getOrderStatus(order) === "pending"
  ).length;

  const pickupOrders = orders.filter(
    order => getDeliveryMethod(order) === "pickup"
  ).length;

  const shippingOrders = orders.filter(
    order => getDeliveryMethod(order) === "shipping"
  ).length;

  const filteredOrders = orders.filter(order => {
    const searchableText = [
      order.name,
      order.email,
      order.product,
      order._id,
      order.trackingNumber,
    ]
      .join(" ")
      .toLowerCase();

    const matchesSearch = searchableText.includes(search);

    const matchesMethod =
      methodFilter === "all" ||
      getDeliveryMethod(order) === methodFilter;

    const matchesStatus =
      statusFilter === "all" ||
      getOrderStatus(order) === statusFilter;

    return matchesSearch && matchesMethod && matchesStatus;
  });

  return (
    <main className="min-h-screen bg-neutral-100 text-black p-4 md:p-8">

      {/* Header */}

      <div className="flex flex-wrap justify-between items-center gap-6 mb-8">

        <div>
          <h1 className="text-4xl font-bold">
            casadrew* Admin
          </h1>

          <p className="mt-2">
            Manage your magazine orders.
          </p>
        </div>

        <div className="flex gap-3">

          <Link
            href="/admin/settings"
            className="border border-black px-6 py-3"
          >
            Settings
          </Link>

          <form action={logout}>
            <button className="bg-black text-white px-6 py-3">
              Logout
            </button>
          </form>

        </div>

      </div>

      {/* Order Statistics */}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 mb-12">

        <div className="bg-white p-6">
          <p>Total Orders</p>
          <h2 className="text-3xl font-bold mt-2">
            {orders.length}
          </h2>
        </div>

        <div className="bg-white p-6">
          <p>Total CAD Sales</p>
          <h2 className="text-3xl font-bold mt-2">
            {formatMoney(totalSales)}
          </h2>
        </div>

        <div className="bg-white p-6">
          <p>Pending Orders</p>
          <h2 className="text-3xl font-bold mt-2">
            {pendingOrders}
          </h2>
        </div>

        <div className="bg-white p-6">
          <p>Pickup Orders</p>
          <h2 className="text-3xl font-bold mt-2">
            {pickupOrders}
          </h2>
        </div>

        <div className="bg-white p-6">
          <p>Shipping Orders</p>
          <h2 className="text-3xl font-bold mt-2">
            {shippingOrders}
          </h2>
        </div>

      </div>

      {/* Search and Filters */}

      <h2 className="text-3xl font-bold mb-6">
        Orders
      </h2>

      <form
        action="/admin"
        method="GET"
        className="bg-white p-6 mb-6"
      >

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">

          <div>
            <label className="block font-medium mb-2" htmlFor="search">
              Search Orders
            </label>

            <input
              id="search"
              type="search"
              name="search"
              defaultValue={search}
              placeholder="Name, email or tracking..."
              className="border p-3 w-full"
            />
          </div>

          <div>
            <label className="block font-medium mb-2" htmlFor="method">
              Delivery Method
            </label>

            <select
              id="method"
              name="method"
              defaultValue={methodFilter}
              className="border p-3 w-full"
            >
              <option value="all">All Methods</option>
              <option value="pickup">Local Pickup</option>
              <option value="shipping">Shipping</option>
              <option value="unknown">Unknown</option>
            </select>
          </div>

          <div>
            <label className="block font-medium mb-2" htmlFor="status">
              Order Status
            </label>

            <select
              id="status"
              name="status"
              defaultValue={statusFilter}
              className="border p-3 w-full"
            >
              <option value="all">All Statuses</option>
              <option value="pending">Pending</option>
              <option value="ready">Ready for Pickup</option>
              <option value="collected">Collected</option>
              <option value="shipped">Shipped</option>
              <option value="delivered">Delivered</option>
            </select>
          </div>

          <div className="flex items-end gap-3">

            <button
              type="submit"
              className="bg-black text-white px-6 py-3"
            >
              Search
            </button>

            <Link
              href="/admin"
              className="border border-black px-6 py-3"
            >
              Clear
            </Link>

          </div>

        </div>

      </form>

      <p className="text-sm text-gray-600 mb-4">
        Showing {filteredOrders.length} of {orders.length} orders
      </p>

      {/* Orders Table */}

      <div className="overflow-x-auto">

        <table className="w-full bg-white text-left min-w-[1200px]">

          <thead className="bg-neutral-200">
            <tr>
              <th className="p-4">Customer</th>
              <th className="p-4">Product</th>
              <th className="p-4">Quantity</th>
              <th className="p-4">Shipping Fee</th>
              <th className="p-4">Total Paid</th>
              <th className="p-4">Payment</th>
              <th className="p-4">Delivery Method</th>
              <th className="p-4">Address</th>
              <th className="p-4">Order Status</th>
              <th className="p-4">Date</th>
            </tr>
          </thead>

          <tbody>

            {filteredOrders.length === 0 && (
              <tr>
                <td colSpan={10} className="p-8 text-center">
                  No matching orders found.
                </td>
              </tr>
            )}

            {filteredOrders.map(order => {
              const method = getDeliveryMethod(order);
              const isPickup = method === "pickup";
              const address = order.shipping?.address;

              return (
                <tr key={order._id} className="border-b">

                  <td className="p-4 min-w-48">

                    <p>{order.name || "Customer"}</p>

                    <p className="text-sm text-gray-500 break-all">
                      {order.email || "No email"}
                    </p>

                  </td>

                  <td className="p-4">
                    {order.product || "casadrew* Mag Vol 1"}
                  </td>

                  <td className="p-4">
                    {order.quantity ?? "—"}
                  </td>

                  <td className="p-4">
                    {order.shippingFee === undefined
                      ? "—"
                      : formatMoney(
                          order.shippingFee,
                          order.currency
                        )}
                  </td>

                  <td className="p-4 font-bold whitespace-nowrap">
                    {formatMoney(order.amount, order.currency)}
                  </td>

                  <td className="p-4 text-green-600">
                    Paid
                  </td>

                  <td className="p-4">

                    {isPickup ? (
                      <span className="bg-neutral-200 px-3 py-2 text-sm whitespace-nowrap">
                        Local Pickup
                      </span>
                    ) : method === "shipping" ? (
                      <span className="bg-blue-100 text-blue-800 px-3 py-2 text-sm whitespace-nowrap">
                        Shipping
                      </span>
                    ) : (
                      <span className="text-gray-500">
                        Unknown
                      </span>
                    )}

                  </td>

                  <td className="p-4 text-sm min-w-40">

                    {isPickup ? (
                      <p>Pickup order</p>
                    ) : address ? (
                      <>
                        <p>{order.shipping?.name}</p>
                        <p>{address.line1}</p>
                        <p>{address.line2}</p>
                        <p>
                          {address.city}, {address.state}
                        </p>
                        <p>{address.postal_code}</p>
                        <p>{address.country}</p>
                      </>
                    ) : (
                      <p>No address</p>
                    )}

                  </td>

                  <td className="p-4 min-w-52">

                    <form action={updateOrder} className="space-y-3">

                      <input
                        type="hidden"
                        name="id"
                        value={order._id}
                      />

                      <select
                        name="status"
                        aria-label="Order status"
                        defaultValue={getOrderStatus(order)}
                        className="border p-2 w-full"
                      >

                        <option value="pending">
                          Pending
                        </option>

                        {isPickup ? (
                          <>
                            <option value="ready">
                              Ready for Pickup
                            </option>

                            <option value="collected">
                              Collected
                            </option>
                          </>
                        ) : (
                          <>
                            <option value="shipped">
                              Shipped
                            </option>

                            <option value="delivered">
                              Delivered
                            </option>
                          </>
                        )}

                      </select>

                      {method === "shipping" && (
                        <input
                          type="text"
                          name="trackingNumber"
                          aria-label="Tracking number"
                          placeholder="Tracking number"
                          defaultValue={order.trackingNumber || ""}
                          maxLength={150}
                          className="border p-2 w-full text-sm"
                        />
                      )}

                      <button
                        type="submit"
                        className="bg-black text-white px-4 py-2 w-full"
                      >
                        Update Order
                      </button>

                    </form>

                  </td>

                  <td className="p-4 whitespace-nowrap">

                    {order.createdAt
                      ? order.createdAt.toLocaleDateString("en-CA")
                      : "—"}

                  </td>

                </tr>
              );
            })}

          </tbody>

        </table>

      </div>

    </main>
  );
  });
}

export default function Admin({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  return (
    <Suspense fallback={<p className="p-8">Loading orders...</p>}>
      <Dashboard searchParams={searchParams} />
    </Suspense>
  );
}