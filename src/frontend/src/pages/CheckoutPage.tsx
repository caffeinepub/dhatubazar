import { useState } from "react";
import { OrderStatus, PaymentMethod } from "../backend";
import type { Order } from "../backend";
import { useCart } from "../contexts/CartContext";
import { useLang } from "../contexts/LanguageContext";
import { backend } from "../lib/backendSingleton";
import { navigate } from "../lib/router";
import { formLabels, metalLabels } from "../lib/translations";

export function CheckoutPage() {
  const { lang, t } = useLang();
  const { items, cartTotal, clearCart } = useCart();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    customerName: "",
    customerPhone: "",
    customerEmail: "",
    deliveryAddress: "",
    city: "",
    state: "",
    pincode: "",
    deliveryNotes: "",
    paymentMethod: "cod" as "cod" | "bank_transfer",
  });

  if (items.length === 0) {
    navigate("/cart");
    return null;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const orderItems = items.map((item) => ({
        productId: item.product.id,
        productName: item.product.nameEn,
        quantity: BigInt(item.quantity),
        unitPrice: item.product.pricePerUnit,
        unit: item.product.unit,
      }));
      const order: Order = {
        id: 0n,
        customerName: form.customerName,
        customerPhone: form.customerPhone,
        customerEmail: form.customerEmail || undefined,
        deliveryAddress: form.deliveryAddress,
        city: form.city,
        state: form.state,
        pincode: form.pincode,
        deliveryNotes: form.deliveryNotes,
        items: orderItems,
        totalAmount: cartTotal,
        paymentMethod:
          form.paymentMethod === "cod"
            ? PaymentMethod.cod
            : PaymentMethod.bank_transfer,
        status: OrderStatus.pending,
        createdAt: 0n,
        updatedAt: 0n,
        notes: "",
      };
      const orderId = await backend.placeOrder(order);
      clearCart();
      navigate(`/order-confirmation/${orderId}`);
    } catch (err) {
      console.error(err);
      alert(t.error);
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    "w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-orange-400 text-sm";

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-5xl mx-auto px-4">
        <h1 className="text-2xl font-bold text-slate-900 mb-6">{t.checkout}</h1>
        <form onSubmit={handleSubmit}>
          <div className="md:grid md:grid-cols-3 md:gap-6">
            <div className="md:col-span-2 space-y-6">
              <div className="bg-white rounded-xl border border-gray-200 p-6">
                <h2 className="font-semibold text-slate-800 mb-4">
                  {t.customerDetails}
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="co-name"
                      className="block text-sm text-slate-600 mb-1"
                    >
                      {t.name} *
                    </label>
                    <input
                      id="co-name"
                      data-ocid="checkout.name.input"
                      className={inputClass}
                      required
                      value={form.customerName}
                      onChange={(e) =>
                        setForm({ ...form, customerName: e.target.value })
                      }
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="co-phone"
                      className="block text-sm text-slate-600 mb-1"
                    >
                      {t.phone} *
                    </label>
                    <input
                      id="co-phone"
                      data-ocid="checkout.phone.input"
                      className={inputClass}
                      required
                      type="tel"
                      value={form.customerPhone}
                      onChange={(e) =>
                        setForm({ ...form, customerPhone: e.target.value })
                      }
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label
                      htmlFor="co-email"
                      className="block text-sm text-slate-600 mb-1"
                    >
                      {t.email}
                    </label>
                    <input
                      id="co-email"
                      className={inputClass}
                      type="email"
                      value={form.customerEmail}
                      onChange={(e) =>
                        setForm({ ...form, customerEmail: e.target.value })
                      }
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label
                      htmlFor="co-address"
                      className="block text-sm text-slate-600 mb-1"
                    >
                      {t.address} *
                    </label>
                    <textarea
                      id="co-address"
                      data-ocid="checkout.address.input"
                      className={inputClass}
                      required
                      rows={2}
                      value={form.deliveryAddress}
                      onChange={(e) =>
                        setForm({ ...form, deliveryAddress: e.target.value })
                      }
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="co-city"
                      className="block text-sm text-slate-600 mb-1"
                    >
                      {t.city} *
                    </label>
                    <input
                      id="co-city"
                      data-ocid="checkout.city.input"
                      className={inputClass}
                      required
                      value={form.city}
                      onChange={(e) =>
                        setForm({ ...form, city: e.target.value })
                      }
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="co-state"
                      className="block text-sm text-slate-600 mb-1"
                    >
                      {t.state} *
                    </label>
                    <input
                      id="co-state"
                      data-ocid="checkout.state.input"
                      className={inputClass}
                      required
                      value={form.state}
                      onChange={(e) =>
                        setForm({ ...form, state: e.target.value })
                      }
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="co-pincode"
                      className="block text-sm text-slate-600 mb-1"
                    >
                      {t.pincode} *
                    </label>
                    <input
                      id="co-pincode"
                      data-ocid="checkout.pincode.input"
                      className={inputClass}
                      required
                      value={form.pincode}
                      onChange={(e) =>
                        setForm({ ...form, pincode: e.target.value })
                      }
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="co-notes"
                      className="block text-sm text-slate-600 mb-1"
                    >
                      {t.deliveryNotes}
                    </label>
                    <input
                      id="co-notes"
                      className={inputClass}
                      value={form.deliveryNotes}
                      onChange={(e) =>
                        setForm({ ...form, deliveryNotes: e.target.value })
                      }
                    />
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-xl border border-gray-200 p-6">
                <h2 className="font-semibold text-slate-800 mb-4">
                  {t.paymentMethod}
                </h2>
                <div className="space-y-3">
                  <label
                    className="flex items-center gap-3 cursor-pointer p-3 rounded-lg border-2 transition-colors"
                    style={{
                      borderColor:
                        form.paymentMethod === "cod" ? "#f97316" : "#e5e7eb",
                    }}
                  >
                    <input
                      type="radio"
                      name="payment"
                      value="cod"
                      checked={form.paymentMethod === "cod"}
                      onChange={() =>
                        setForm({ ...form, paymentMethod: "cod" })
                      }
                      className="accent-orange-500"
                    />
                    <span className="font-medium">{t.cod}</span>
                  </label>
                  <label
                    className="flex items-center gap-3 cursor-pointer p-3 rounded-lg border-2 transition-colors"
                    style={{
                      borderColor:
                        form.paymentMethod === "bank_transfer"
                          ? "#f97316"
                          : "#e5e7eb",
                    }}
                  >
                    <input
                      data-ocid="checkout.payment.select"
                      type="radio"
                      name="payment"
                      value="bank_transfer"
                      checked={form.paymentMethod === "bank_transfer"}
                      onChange={() =>
                        setForm({ ...form, paymentMethod: "bank_transfer" })
                      }
                      className="accent-orange-500"
                    />
                    <span className="font-medium">{t.bankTransfer}</span>
                  </label>
                </div>
              </div>
            </div>

            <div className="mt-6 md:mt-0">
              <div className="bg-white rounded-xl border border-gray-200 p-6 sticky top-4">
                <h2 className="font-semibold text-slate-800 mb-4">
                  {t.orderSummary}
                </h2>
                <div className="space-y-3 mb-4">
                  {items.map((item) => {
                    const name =
                      lang === "hi" ? item.product.nameHi : item.product.nameEn;
                    const metalLabel =
                      metalLabels[item.product.metalType]?.[lang] ??
                      item.product.metalType;
                    const formLabel =
                      formLabels[item.product.form]?.[lang] ??
                      item.product.form;
                    return (
                      <div
                        key={item.product.id.toString()}
                        className="flex justify-between text-sm"
                      >
                        <div>
                          <p className="font-medium text-slate-700 leading-tight">
                            {name}
                          </p>
                          <p className="text-slate-400 text-xs">
                            {metalLabel} · {formLabel} × {item.quantity}
                          </p>
                        </div>
                        <span className="font-medium whitespace-nowrap ml-2">
                          ₹
                          {(
                            (Number(item.product.pricePerUnit) / 100) *
                            item.quantity
                          ).toLocaleString("en-IN")}
                        </span>
                      </div>
                    );
                  })}
                </div>
                <div className="border-t pt-3 flex justify-between font-bold text-lg">
                  <span>{t.total}</span>
                  <span className="text-orange-600">
                    ₹{(Number(cartTotal) / 100).toLocaleString("en-IN")}
                  </span>
                </div>
                <button
                  data-ocid="checkout.submit_button"
                  type="submit"
                  disabled={loading}
                  className="w-full mt-4 bg-orange-500 hover:bg-orange-600 disabled:opacity-60 text-white font-semibold py-3 rounded-xl transition-colors"
                >
                  {loading ? t.loading : t.placeOrder}
                </button>
              </div>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
