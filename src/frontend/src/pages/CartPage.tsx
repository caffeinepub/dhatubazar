import { ArrowRight, ShoppingBag, Trash2 } from "lucide-react";
import { useCart } from "../contexts/CartContext";
import { useLang } from "../contexts/LanguageContext";
import { navigate } from "../lib/router";
import { formLabels, metalLabels } from "../lib/translations";

export function CartPage() {
  const { lang, t } = useLang();
  const { items, removeFromCart, updateQuantity, cartTotal } = useCart();

  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <ShoppingBag size={64} className="text-slate-300 mx-auto mb-4" />
          <p className="text-slate-500 text-lg mb-6">{t.cartEmpty}</p>
          <button
            type="button"
            onClick={() => navigate("/")}
            className="bg-orange-500 hover:bg-orange-600 text-white px-6 py-3 rounded-xl font-medium"
          >
            {t.backToCatalog}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4">
        <h1 className="text-2xl font-bold text-slate-900 mb-6">{t.myCart}</h1>

        <div className="space-y-4 mb-6">
          {items.map((item, i) => {
            const name =
              lang === "hi" ? item.product.nameHi : item.product.nameEn;
            const price = Number(item.product.pricePerUnit) / 100;
            const subtotal = (price * item.quantity).toLocaleString("en-IN");
            const metalLabel =
              metalLabels[item.product.metalType]?.[lang] ??
              item.product.metalType;
            const formLabel =
              formLabels[item.product.form]?.[lang] ?? item.product.form;

            return (
              <div
                key={item.product.id.toString()}
                data-ocid={`cart.item.${i + 1}`}
                className="bg-white rounded-xl border border-gray-200 p-4 flex items-center gap-4"
              >
                {item.product.imageUrl ? (
                  <img
                    src={item.product.imageUrl}
                    alt={name}
                    className="w-16 h-16 object-cover rounded-lg"
                  />
                ) : (
                  <div className="w-16 h-16 bg-slate-100 rounded-lg flex items-center justify-center text-2xl">
                    🔩
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-slate-800 truncate">
                    {name}
                  </h3>
                  <p className="text-xs text-slate-500">
                    {metalLabel} · {formLabel} · {item.product.grade}
                  </p>
                  <p className="text-sm text-slate-700 mt-1">
                    ₹{price.toLocaleString("en-IN")} {t.perUnit}{" "}
                    {item.product.unit}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      updateQuantity(item.product.id, item.quantity - 1)
                    }
                    className="w-8 h-8 rounded-full border border-gray-300 flex items-center justify-center hover:bg-gray-100"
                  >
                    -
                  </button>
                  <input
                    data-ocid={`cart.quantity.input.${i + 1}`}
                    type="number"
                    value={item.quantity}
                    onChange={(e) =>
                      updateQuantity(
                        item.product.id,
                        Number.parseInt(e.target.value) || 1,
                      )
                    }
                    className="w-14 text-center border border-gray-300 rounded-lg py-1 text-sm focus:outline-none focus:ring-1 focus:ring-orange-400"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      updateQuantity(item.product.id, item.quantity + 1)
                    }
                    className="w-8 h-8 rounded-full border border-gray-300 flex items-center justify-center hover:bg-gray-100"
                  >
                    +
                  </button>
                </div>
                <div className="text-right">
                  <p className="font-bold text-slate-900">₹{subtotal}</p>
                  <button
                    type="button"
                    data-ocid={`cart.remove_button.${i + 1}`}
                    onClick={() => removeFromCart(item.product.id)}
                    className="text-red-400 hover:text-red-600 mt-1"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <div className="flex justify-between items-center text-xl font-bold mb-4">
            <span>{t.total}:</span>
            <span className="text-orange-600">
              ₹{(Number(cartTotal) / 100).toLocaleString("en-IN")}
            </span>
          </div>
          <button
            type="button"
            data-ocid="cart.checkout_button"
            onClick={() => navigate("/checkout")}
            className="w-full flex items-center justify-center gap-2 bg-orange-500 hover:bg-orange-600 text-white font-semibold py-3 rounded-xl transition-colors"
          >
            {t.proceedToOrder} <ArrowRight size={20} />
          </button>
        </div>
      </div>
    </div>
  );
}
