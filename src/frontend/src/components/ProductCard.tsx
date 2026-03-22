import { ShoppingCart } from "lucide-react";
import type { Product } from "../backend";
import { useCart } from "../contexts/CartContext";
import { useLang } from "../contexts/LanguageContext";
import { navigate } from "../lib/router";
import { formLabels, metalLabels } from "../lib/translations";

interface Props {
  product: Product;
  index?: number;
}

export function ProductCard({ product, index = 1 }: Props) {
  const { lang, t } = useLang();
  const { addToCart } = useCart();
  const name = lang === "hi" ? product.nameHi : product.nameEn;
  const metalLabel =
    metalLabels[product.metalType]?.[lang] ?? product.metalType;
  const formLabel = formLabels[product.form]?.[lang] ?? product.form;
  const price = Number(product.pricePerUnit) / 100;

  return (
    <div className="bg-white rounded-xl border border-gray-200 shadow-sm hover:shadow-md transition-shadow overflow-hidden">
      <button
        type="button"
        className="w-full cursor-pointer block"
        onClick={() => navigate(`/product/${product.id}`)}
      >
        {product.imageUrl ? (
          <img
            src={product.imageUrl}
            alt={name}
            className="w-full h-44 object-cover"
          />
        ) : (
          <div className="w-full h-44 bg-gradient-to-br from-slate-100 to-slate-200 flex items-center justify-center">
            <span className="text-4xl">🔩</span>
          </div>
        )}
      </button>
      <div className="p-4">
        <div className="flex gap-2 mb-2">
          <span className="text-xs bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full">
            {metalLabel}
          </span>
          <span className="text-xs bg-orange-50 text-orange-600 px-2 py-0.5 rounded-full">
            {formLabel}
          </span>
        </div>
        <button
          type="button"
          className="font-semibold text-slate-800 text-base mb-1 hover:text-orange-600 leading-tight text-left w-full"
          onClick={() => navigate(`/product/${product.id}`)}
        >
          {name}
        </button>
        {product.grade && (
          <p className="text-xs text-slate-500 mb-2">
            {t.grade}: {product.grade}
          </p>
        )}
        <p className="text-lg font-bold text-slate-900">
          ₹{price.toLocaleString("en-IN")}
          <span className="text-sm font-normal text-slate-500 ml-1">
            {t.perUnit} {product.unit}
          </span>
        </p>
        <p className="text-xs text-green-600 mb-3">
          {t.inStock}: {product.availableQuantity.toString()} {product.unit}
        </p>
        <button
          type="button"
          data-ocid={`product.add_to_cart.button.${index}`}
          onClick={() => addToCart(product, 1)}
          className="w-full flex items-center justify-center gap-2 bg-orange-500 hover:bg-orange-600 text-white font-medium py-2 px-4 rounded-lg transition-colors text-sm"
        >
          <ShoppingCart size={16} />
          {t.addToCart}
        </button>
      </div>
    </div>
  );
}
