import { X } from "lucide-react";
import { useEffect, useState } from "react";
import type { Order } from "../../backend";
import { OrderStatus } from "../../backend";
import { useLang } from "../../contexts/LanguageContext";
import { backend } from "../../lib/backendSingleton";
import { statusColors } from "../../lib/translations";
import { AdminLayout } from "./AdminLayout";

export function AdminOrdersPage() {
  const { t } = useLang();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<Order | null>(null);
  const [noteText, setNoteText] = useState("");
  const [saving, setSaving] = useState(false);

  const statusLabels: Record<string, string> = {
    pending: t.pending,
    confirmed: t.confirmed,
    processing: t.processing,
    shipped: t.shipped,
    delivered: t.delivered,
    cancelled: t.cancelled,
  };

  const loadOrders = () => {
    backend
      .listOrders()
      .then((o) => {
        setOrders(o);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  };

  // biome-ignore lint/correctness/useExhaustiveDependencies: initial load only
  useEffect(() => {
    loadOrders();
  }, []);

  const handleStatusChange = async (id: bigint, status: string) => {
    setSaving(true);
    await backend.updateOrderStatus(id, status as OrderStatus);
    loadOrders();
    if (selected?.id === id)
      setSelected({ ...selected, status: status as OrderStatus });
    setSaving(false);
  };

  const handleSaveNote = async () => {
    if (!selected) return;
    setSaving(true);
    await backend.addOrderNotes(selected.id, noteText);
    setNoteText("");
    loadOrders();
    setSaving(false);
  };

  return (
    <AdminLayout>
      <div className="p-6">
        <h1 className="text-2xl font-bold text-slate-900 mb-6">{t.orders}</h1>

        {loading ? (
          <div className="flex justify-center py-16">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-orange-500" />
          </div>
        ) : (
          <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 border-b">
                <tr>
                  <th className="text-left px-4 py-3 text-slate-600">ID</th>
                  <th className="text-left px-4 py-3 text-slate-600">
                    {t.name}
                  </th>
                  <th className="text-left px-4 py-3 text-slate-600">
                    {t.phone}
                  </th>
                  <th className="text-left px-4 py-3 text-slate-600">
                    {t.total}
                  </th>
                  <th className="text-left px-4 py-3 text-slate-600">
                    {t.status}
                  </th>
                  <th className="px-4 py-3" />
                </tr>
              </thead>
              <tbody>
                {orders.length === 0 ? (
                  <tr>
                    <td
                      colSpan={6}
                      className="text-center py-12 text-slate-400"
                    >
                      No orders
                    </td>
                  </tr>
                ) : (
                  orders.map((o, i) => (
                    <tr
                      key={o.id.toString()}
                      data-ocid={`admin.order.item.${i + 1}`}
                      className="border-b hover:bg-gray-50"
                    >
                      <td className="px-4 py-3 text-slate-500">
                        #{o.id.toString()}
                      </td>
                      <td className="px-4 py-3 font-medium">
                        {o.customerName}
                      </td>
                      <td className="px-4 py-3 text-slate-600">
                        {o.customerPhone}
                      </td>
                      <td className="px-4 py-3 font-medium">
                        ₹{(Number(o.totalAmount) / 100).toLocaleString("en-IN")}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`px-2 py-1 rounded-full text-xs font-medium ${statusColors[o.status] ?? ""}`}
                        >
                          {statusLabels[o.status] ?? o.status}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <button
                          type="button"
                          onClick={() => {
                            setSelected(o);
                            setNoteText(o.notes || "");
                          }}
                          className="text-blue-500 hover:text-blue-700 text-xs font-medium"
                        >
                          {t.viewDetails}
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}

        {selected && (
          <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between p-6 border-b">
                <h2 className="font-semibold text-slate-900">
                  {t.orderDetails} #{selected.id.toString()}
                </h2>
                <button type="button" onClick={() => setSelected(null)}>
                  <X size={20} />
                </button>
              </div>
              <div className="p-6 space-y-4">
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div>
                    <p className="text-slate-500">{t.name}</p>
                    <p className="font-medium">{selected.customerName}</p>
                  </div>
                  <div>
                    <p className="text-slate-500">{t.phone}</p>
                    <p className="font-medium">{selected.customerPhone}</p>
                  </div>
                  <div className="col-span-2">
                    <p className="text-slate-500">{t.address}</p>
                    <p className="font-medium">
                      {selected.deliveryAddress}, {selected.city},{" "}
                      {selected.state} - {selected.pincode}
                    </p>
                  </div>
                </div>

                <div>
                  <p className="text-sm text-slate-500 mb-2">
                    {t.orderDetails}
                  </p>
                  {selected.items.map((item) => (
                    <div
                      key={`${item.productId.toString()}-${item.productName}`}
                      className="flex justify-between text-sm py-1 border-b"
                    >
                      <span>
                        {item.productName} × {item.quantity.toString()}
                      </span>
                      <span>
                        ₹
                        {(
                          (Number(item.unitPrice) / 100) *
                          Number(item.quantity)
                        ).toLocaleString("en-IN")}
                      </span>
                    </div>
                  ))}
                  <div className="flex justify-between font-bold mt-2">
                    <span>{t.total}</span>
                    <span>
                      ₹
                      {(Number(selected.totalAmount) / 100).toLocaleString(
                        "en-IN",
                      )}
                    </span>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="ao-status"
                    className="block text-sm text-slate-600 mb-1"
                  >
                    {t.updateStatus}
                  </label>
                  <select
                    id="ao-status"
                    data-ocid="admin.order.status.select"
                    value={selected.status}
                    onChange={(e) =>
                      handleStatusChange(selected.id, e.target.value)
                    }
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400"
                  >
                    {Object.values(OrderStatus).map((s) => (
                      <option key={s} value={s}>
                        {statusLabels[s] ?? s}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="ao-notes"
                    className="block text-sm text-slate-600 mb-1"
                  >
                    {t.adminNotes}
                  </label>
                  {selected.notes && (
                    <p className="text-slate-600 text-sm bg-gray-50 p-2 rounded-lg mb-2">
                      {selected.notes}
                    </p>
                  )}
                  <textarea
                    id="ao-notes"
                    value={noteText}
                    onChange={(e) => setNoteText(e.target.value)}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400"
                    rows={2}
                    placeholder={t.addNote}
                  />
                  <button
                    type="button"
                    onClick={handleSaveNote}
                    disabled={saving || !noteText}
                    className="mt-2 bg-orange-500 hover:bg-orange-600 disabled:opacity-60 text-white text-sm px-4 py-2 rounded-lg"
                  >
                    {saving ? t.loading : t.saveNote}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
