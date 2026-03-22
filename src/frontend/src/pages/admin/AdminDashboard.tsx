import { Clock, Package, ShoppingBag, TrendingUp } from "lucide-react";
import { useEffect, useState } from "react";
import type { Order, Product } from "../../backend";
import { useLang } from "../../contexts/LanguageContext";
import { backend } from "../../lib/backendSingleton";
import { navigate } from "../../lib/router";
import { AdminLayout } from "./AdminLayout";

export function AdminDashboard() {
  const { t } = useLang();
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([backend.listActiveProducts(), backend.listOrders()])
      .then(([p, o]) => {
        setProducts(p);
        setOrders(o);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const pendingCount = orders.filter((o) => o.status === "pending").length;

  return (
    <AdminLayout>
      <div className="p-6">
        <h1 className="text-2xl font-bold text-slate-900 mb-6">
          {t.dashboard}
        </h1>

        {loading ? (
          <div className="flex items-center justify-center h-40">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-orange-500" />
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
              <div className="bg-white rounded-xl border border-gray-200 p-5">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-blue-50 rounded-lg">
                    <Package size={20} className="text-blue-600" />
                  </div>
                  <div>
                    <p className="text-slate-500 text-sm">{t.totalProducts}</p>
                    <p className="text-2xl font-bold text-slate-900">
                      {products.length}
                    </p>
                  </div>
                </div>
              </div>
              <div className="bg-white rounded-xl border border-gray-200 p-5">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-green-50 rounded-lg">
                    <ShoppingBag size={20} className="text-green-600" />
                  </div>
                  <div>
                    <p className="text-slate-500 text-sm">{t.totalOrders}</p>
                    <p className="text-2xl font-bold text-slate-900">
                      {orders.length}
                    </p>
                  </div>
                </div>
              </div>
              <div className="bg-white rounded-xl border border-gray-200 p-5">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-yellow-50 rounded-lg">
                    <Clock size={20} className="text-yellow-600" />
                  </div>
                  <div>
                    <p className="text-slate-500 text-sm">{t.pendingOrders}</p>
                    <p className="text-2xl font-bold text-slate-900">
                      {pendingCount}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              <div className="bg-white rounded-xl border border-gray-200 p-5">
                <div className="flex items-center justify-between mb-3">
                  <h2 className="font-semibold text-slate-800">{t.products}</h2>
                  <button
                    type="button"
                    data-ocid="admin.products_link"
                    onClick={() => navigate("/admin/products")}
                    className="text-orange-600 hover:underline text-sm"
                  >
                    {t.viewDetails}
                  </button>
                </div>
                <div className="space-y-2">
                  {products.slice(0, 5).map((p) => (
                    <div
                      key={p.id.toString()}
                      className="flex justify-between text-sm"
                    >
                      <span className="text-slate-700">{p.nameEn}</span>
                      <span className="text-slate-500">
                        ₹
                        {(Number(p.pricePerUnit) / 100).toLocaleString("en-IN")}{" "}
                        / {p.unit}
                      </span>
                    </div>
                  ))}
                  {products.length === 0 && (
                    <p className="text-slate-400 text-sm">{t.noProducts}</p>
                  )}
                </div>
              </div>
              <div className="bg-white rounded-xl border border-gray-200 p-5">
                <div className="flex items-center justify-between mb-3">
                  <h2 className="font-semibold text-slate-800">{t.orders}</h2>
                  <button
                    type="button"
                    data-ocid="admin.orders_link"
                    onClick={() => navigate("/admin/orders")}
                    className="text-orange-600 hover:underline text-sm"
                  >
                    {t.viewDetails}
                  </button>
                </div>
                <div className="space-y-2">
                  {orders.slice(0, 5).map((o) => (
                    <div
                      key={o.id.toString()}
                      className="flex justify-between text-sm"
                    >
                      <span className="text-slate-700">{o.customerName}</span>
                      <span className="text-orange-600">
                        ₹{(Number(o.totalAmount) / 100).toLocaleString("en-IN")}
                      </span>
                    </div>
                  ))}
                  {orders.length === 0 && (
                    <p className="text-slate-400 text-sm">No orders yet</p>
                  )}
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </AdminLayout>
  );
}
