import { ArrowLeft, ShoppingCart } from "lucide-react";
import { useEffect, useState } from "react";
import type { Product } from "../backend";
import { useCart } from "../contexts/CartContext";
import { useLang } from "../contexts/LanguageContext";
import { backend } from "../lib/backendSingleton";
import { navigate } from "../lib/router";
import { formLabels, metalLabels } from "../lib/translations";

export function ProductDetailPage({ productId }: { productId: bigint }) {
  const { lang, t } = useLang();
  const { addToCart } = useCart();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);

  useEffect(() => {
    backend
      .getProduct(productId)
      .then((p) => {
        setProduct(p);
        setQuantity(Number(p.minOrderQuantity) || 1);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [productId]);

  if (loading)
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-orange-500" />
      </div>
    );

  if (!product)
    return (
      <div className="min-h-screen flex items-center justify-center text-slate-500">
        {t.error}
      </div>
    );

  const name = lang === "hi" ? product.nameHi : product.nameEn;
  const description =
    lang === "hi" ? product.descriptionHi : product.descriptionEn;
  const metalLabel =
    metalLabels[product.metalType]?.[lang] ?? product.metalType;
  const formLabel = formLabels[product.form]?.[lang] ?? product.form;
  const price = Number(product.pricePerUnit) / 100;

  const handleAddToCart = () => {
    addToCart(product, quantity);
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-5xl mx-auto px-4">
        <button
          type="button"
          onClick={() => navigate("/")}
          className="flex items-center gap-2 text-slate-600 hover:text-slate-900 mb-6"
        >
          <ArrowLeft size={18} /> {t.backToCatalog}
        </button>

        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
          <div className="md:flex">
            <div className="md:w-2/5">
              {product.imageUrl ? (
                <img
                  src={product.imageUrl}
                  alt={name}
                  className="w-full h-72 md:h-full object-cover"
                />
              ) : (
                <div className="w-full h-72 md:h-full bg-gradient-to-br from-slate-100 to-slate-200 flex items-center justify-center">
                  <span className="text-8xl">🔩</span>
                </div>
              )}
            </div>

            <div className="md:w-3/5 p-6 md:p-8">
              <div className="flex gap-2 mb-3">
                <span className="text-sm bg-slate-100 text-slate-600 px-3 py-1 rounded-full">
                  {metalLabel}
                </span>
                <span className="text-sm bg-orange-50 text-orange-600 px-3 py-1 rounded-full">
                  {formLabel}
                </span>
              </div>
              <h1 className="text-2xl font-bold text-slate-900 mb-2">{name}</h1>
              {product.grade && (
                <p className="text-slate-600 mb-4">
                  {t.grade}: <strong>{product.grade}</strong>
                </p>
              )}

              <div className="mb-4">
                <span className="text-3xl font-bold text-slate-900">
                  ₹{price.toLocaleString("en-IN")}
                </span>
                <span className="text-slate-500 ml-2">
                  {t.perUnit} {product.unit}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-4 mb-6 text-sm">
                <div className="bg-gray-50 p-3 rounded-lg">
                  <p className="text-slate-500">{t.availableQty}</p>
                  <p className="font-semibold text-slate-900">
                    {product.availableQuantity.toString()} {product.unit}
                  </p>
                </div>
                <div className="bg-gray-50 p-3 rounded-lg">
                  <p className="text-slate-500">{t.minOrder}</p>
                  <p className="font-semibold text-slate-900">
                    {product.minOrderQuantity.toString()} {product.unit}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 mb-6">
                <label
                  htmlFor="pd-quantity"
                  className="text-sm font-medium text-slate-700"
                >
                  {t.quantity}:
                </label>
                <input
                  id="pd-quantity"
                  data-ocid="product.quantity.input"
                  type="number"
                  min={Number(product.minOrderQuantity)}
                  max={Number(product.availableQuantity)}
                  value={quantity}
                  onChange={(e) =>
                    setQuantity(
                      Math.max(
                        Number(product.minOrderQuantity),
                        Number.parseInt(e.target.value) || 1,
                      ),
                    )
                  }
                  className="w-24 border border-gray-300 rounded-lg px-3 py-2 text-center focus:outline-none focus:ring-2 focus:ring-orange-400"
                />
                <span className="text-slate-500 text-sm">{product.unit}</span>
              </div>

              <button
                type="button"
                data-ocid="product.add_to_cart.button"
                onClick={handleAddToCart}
                className={`w-full flex items-center justify-center gap-2 font-semibold py-3 px-6 rounded-xl transition-colors text-white ${added ? "bg-green-500" : "bg-orange-500 hover:bg-orange-600"}`}
              >
                <ShoppingCart size={20} />
                {added ? "Added!" : t.addToCart}
              </button>
            </div>
          </div>

          {(product.specifications || description) && (
            <div className="border-t border-gray-100 p-6 md:p-8">
              {description && (
                <div className="mb-4">
                  <h3 className="font-semibold text-slate-800 mb-2">
                    {t.description}
                  </h3>
                  <p className="text-slate-600 leading-relaxed">
                    {description}
                  </p>
                </div>
              )}
              {product.specifications && (
                <div>
                  <h3 className="font-semibold text-slate-800 mb-2">
                    {t.specifications}
                  </h3>
                  <p className="text-slate-600 leading-relaxed whitespace-pre-line">
                    {product.specifications}
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
