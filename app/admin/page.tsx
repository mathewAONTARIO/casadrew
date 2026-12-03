import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { isAdmin } from "@/lib/admin";
import client from "@/lib/mongodb";

async function logout() {
  "use server";

  const cookie = await cookies();
  cookie.delete("casadrew_admin");

  redirect("/admin/login");
}

async function updateShipping(formData: FormData) {
  "use server";

  if (!(await isAdmin())) {
    redirect("/admin/login");
  }

  const id = formData.get("id");
  const status = formData.get("status");

  if (typeof id !== "string" || typeof status !== "string") {
    return;
  }

  if (!["pending", "shipped", "delivered"].includes(status)) {
    return;
  }

  await client
    .db("massymilliano")
    .collection<{ _id: string; shippingStatus: string }>("orders")
    .updateOne(
      { _id: id },
      { $set: { shippingStatus: status } }
    );

  revalidatePath("/admin");
}

async function Dashboard() {
  if (!(await isAdmin())) {
    redirect("/admin/login");
  }

  const orders = await client
    .db("massymilliano")
    .collection("orders")
    .find({ status: "paid" })
    .sort({ createdAt: -1 })
    .toArray();

  const sales = orders
    .filter(order => order.currency === "cad")
    .reduce((total, order) => total + order.amount, 0);

  const pending = orders.filter(
    order => !order.shippingStatus || order.shippingStatus === "pending"
  ).length;

  return (
    <main className="min-h-screen bg-neutral-100 p-4 md:p-8">

      <div className="flex flex-wrap justify-between items-center gap-4">

        <div>
          <h1 className="text-4xl font-bold">casadrew* Admin</h1>
          <p className="mt-2">Manage your magazine orders.</p>
        </div>

        <div className="flex gap-4">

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

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8">

        <div className="bg-white p-6">
          <p>Total Orders</p>
          <h2 className="text-3xl font-bold mt-2">
            {orders.length}
          </h2>
        </div>

        <div className="bg-white p-6">
          <p>Total CAD Sales</p>
          <h2 className="text-3xl font-bold mt-2">
            ${(sales / 100).toFixed(2)}
          </h2>
        </div>

        <div className="bg-white p-6">
          <p>Pending Orders</p>
          <h2 className="text-3xl font-bold mt-2">
            {pending}
          </h2>
        </div>

      </div>

      <h2 className="text-3xl font-bold mt-12 mb-6">
        Orders
      </h2>

      <div className="bg-white overflow-x-auto">

        <table className="w-full text-left">

          <thead className="border-b bg-neutral-200">
            <tr>
              <th className="p-4">Customer</th>
              <th className="p-4">Product</th>
              <th className="p-4">Quantity</th>
              <th className="p-4">Total</th>
              <th className="p-4">Payment</th>
              <th className="p-4">Shipping Address</th>
              <th className="p-4">Shipping Status</th>
              <th className="p-4">Date</th>
            </tr>
          </thead>

          <tbody>

            {orders.length === 0 && (
              <tr>
                <td colSpan={8} className="p-8 text-center">
                  No orders yet.
                </td>
              </tr>
            )}

            {orders.map(order => (
              <tr key={String(order._id)} className="border-b">

                <td className="p-4">
                  {order.name || "Customer"}
                  <br />

                  <span className="text-sm text-gray-500">
                    {order.email}
                  </span>
                </td>

                <td className="p-4">
                  {order.product || "casadrew* Mag Vol 1"}
                </td>

                <td className="p-4">
                  {order.quantity ?? "—"}
                </td>

                <td className="p-4">
                  ${(order.amount / 100).toFixed(2)}{" "}
                  {order.currency?.toUpperCase()}
                </td>

                <td className="p-4 text-green-600">
                  Paid
                </td>

                <td className="p-4 text-sm">

                  {order.shipping?.address ? (
                    <>
                      {order.shipping.name}<br />
                      {order.shipping.address.line1}<br />

                      {order.shipping.address.line2 && (
                        <>
                          {order.shipping.address.line2}<br />
                        </>
                      )}

                      {order.shipping.address.city},{" "}
                      {order.shipping.address.state}<br />
                      {order.shipping.address.postal_code}<br />
                      {order.shipping.address.country}
                    </>
                  ) : (
                    "No address"
                  )}

                </td>

                <td className="p-4">

                  <form action={updateShipping}>

                    <input
                      type="hidden"
                      name="id"
                      value={String(order._id)}
                    />

                    <select
                      name="status"
                      defaultValue={order.shippingStatus || "pending"}
                      className="border p-2"
                    >
                      <option value="pending">Pending</option>
                      <option value="shipped">Shipped</option>
                      <option value="delivered">Delivered</option>
                    </select>

                    <button className="block bg-black text-white px-4 py-2 mt-2">
                      Update
                    </button>

                  </form>

                </td>

                <td className="p-4">
                  {new Date(order.createdAt).toLocaleDateString()}
                </td>

              </tr>
            ))}

          </tbody>

        </table>

      </div>

    </main>
  );
}

export default function Admin() {
  return (
    <Suspense fallback={<p className="p-8">Loading orders...</p>}>
      <Dashboard />
    </Suspense>
  );
}