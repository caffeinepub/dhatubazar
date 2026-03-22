import { CheckCircle } from "lucide-react";
import { useEffect, useState } from "react";
import type { Order } from "../backend";
import { useLang } from "../contexts/LanguageContext";
import { backend } from "../lib/backendSingleton";
import { navigate } from "../lib/router";

export function OrderConfirmationPage({ orderId }: { orderId: bigint }) {
  const { t } = useLang();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    backend
      .getOrder(orderId)
      .then((o) => {
        setOrder(o);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [orderId]);

  if (loading)
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-orange-500" />
      </div>
    );

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-2xl mx-auto px-4">
        <div className="text-center mb-8">
          <CheckCircle size={64} className="text-green-500 mx-auto mb-4" />
          <h1 className="text-3xl font-bold text-slate-900">{t.thankYou}</h1>
          <p className="text-slate-600 mt-2">{t.orderPlaced}</p>
          <div className="mt-4 bg-orange-50 border border-orange-200 rounded-xl p-4 inline-block">
            <p className="text-sm text-orange-600">{t.yourOrderId}</p>
            <p
              data-ocid="order_confirmation.order_id"
              className="text-2xl font-bold text-orange-700"
            >
              #{orderId.toString()}
            </p>
          </div>
        </div>

        {order && (
          <div
            data-ocid="order_confirmation.summary.panel"
            className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6"
          >
            <h2 className="font-semibold text-slate-800 mb-4">
              {t.orderSummary}
            </h2>
            <div className="space-y-3 mb-6">
              {order.items.map((item) => (
                <div
                  key={`${item.productId.toString()}-${item.productName}`}
                  className="flex justify-between text-sm"
                >
                  <div>
                    <p className="font-medium text-slate-700">
                      {item.productName}
                    </p>
                    <p className="text-slate-400 text-xs">
                      {item.quantity.toString()} {item.unit}
                    </p>
                  </div>
                  <span className="font-medium">
                    ₹
                    {(
                      (Number(item.unitPrice) / 100) *
                      Number(item.quantity)
                    ).toLocaleString("en-IN")}
                  </span>
                </div>
              ))}
            </div>
            <div className="border-t pt-4 mb-4 flex justify-between font-bold text-lg">
              <span>{t.total}</span>
              <span className="text-orange-600">
                ₹{(Number(order.totalAmount) / 100).toLocaleString("en-IN")}
              </span>
            </div>
            <div className="bg-gray-50 rounded-xl p-4 text-sm space-y-2">
              <p>
                <strong>{t.name}:</strong> {order.customerName}
              </p>
              <p>
                <strong>{t.phone}:</strong> {order.customerPhone}
              </p>
              <p>
                <strong>{t.address}:</strong> {order.deliveryAddress},{" "}
                {order.city}, {order.state} - {order.pincode}
              </p>
              <p>
                <strong>{t.paymentMethod}:</strong>{" "}
                {order.paymentMethod === "cod" ? t.cod : t.bankTransfer}
              </p>
              <p>
                <strong>{t.status}:</strong>{" "}
                <span className="bg-yellow-100 text-yellow-800 px-2 py-0.5 rounded-full">
                  {t.pending}
                </span>
              </p>
            </div>
          </div>
        )}

        <div className="mt-6 text-center">
          <button
            type="button"
            onClick={() => navigate("/")}
            className="bg-orange-500 hover:bg-orange-600 text-white font-semibold px-8 py-3 rounded-xl transition-colors"
          >
            {t.continueShopping}
          </button>
        </div>
      </div>
    </div>
  );
}
