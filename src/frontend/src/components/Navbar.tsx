import { Menu, Package, ShoppingCart, X } from "lucide-react";
import { useState } from "react";
import { useCart } from "../contexts/CartContext";
import { useLang } from "../contexts/LanguageContext";
import { navigate } from "../lib/router";

export function Navbar() {
  const { lang, setLang, t } = useLang();
  const { itemCount } = useCart();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <nav className="bg-slate-900 text-white shadow-lg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <button
            type="button"
            onClick={() => navigate("/")}
            className="flex items-center gap-2 text-xl font-bold text-orange-400 hover:text-orange-300"
          >
            <Package size={24} />
            {t.appName}
          </button>

          <div className="hidden md:flex items-center gap-6">
            <button
              type="button"
              data-ocid="nav.catalog_link"
              onClick={() => navigate("/")}
              className="hover:text-orange-300 transition-colors"
            >
              {t.browseMetals}
            </button>
            <button
              type="button"
              data-ocid="nav.cart_link"
              onClick={() => navigate("/cart")}
              className="relative flex items-center gap-1 hover:text-orange-300 transition-colors"
            >
              <ShoppingCart size={20} />
              {t.myCart}
              {itemCount > 0 && (
                <span className="absolute -top-2 -right-2 bg-orange-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                  {itemCount}
                </span>
              )}
            </button>
            <button
              type="button"
              data-ocid="nav.admin_link"
              onClick={() => navigate("/admin")}
              className="hover:text-orange-300 transition-colors"
            >
              {t.adminPanel}
            </button>
            <button
              type="button"
              data-ocid="nav.lang_toggle"
              onClick={() => setLang(lang === "en" ? "hi" : "en")}
              className="bg-slate-700 hover:bg-slate-600 px-3 py-1 rounded-full text-sm font-medium transition-colors"
            >
              {lang === "en" ? "हिंदी" : "EN"}
            </button>
          </div>

          <div className="md:hidden flex items-center gap-3">
            <button
              type="button"
              data-ocid="nav.cart_link"
              onClick={() => navigate("/cart")}
              className="relative"
            >
              <ShoppingCart size={22} />
              {itemCount > 0 && (
                <span className="absolute -top-2 -right-2 bg-orange-500 text-white text-xs rounded-full w-4 h-4 flex items-center justify-center">
                  {itemCount}
                </span>
              )}
            </button>
            <button type="button" onClick={() => setMenuOpen(!menuOpen)}>
              {menuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>
      </div>

      {menuOpen && (
        <div className="md:hidden bg-slate-800 px-4 py-3 space-y-3">
          <button
            type="button"
            data-ocid="nav.catalog_link"
            onClick={() => {
              navigate("/");
              setMenuOpen(false);
            }}
            className="block w-full text-left hover:text-orange-300"
          >
            {t.browseMetals}
          </button>
          <button
            type="button"
            data-ocid="nav.admin_link"
            onClick={() => {
              navigate("/admin");
              setMenuOpen(false);
            }}
            className="block w-full text-left hover:text-orange-300"
          >
            {t.adminPanel}
          </button>
          <button
            type="button"
            data-ocid="nav.lang_toggle"
            onClick={() => setLang(lang === "en" ? "hi" : "en")}
            className="bg-slate-700 px-3 py-1 rounded-full text-sm"
          >
            {lang === "en" ? "हिंदी" : "EN"}
          </button>
        </div>
      )}
    </nav>
  );
}
