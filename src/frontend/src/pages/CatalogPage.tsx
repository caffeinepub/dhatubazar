import { Search } from "lucide-react";
import { useEffect, useState } from "react";
import type { Product } from "../backend";
import { MetalType, ProductForm } from "../backend";
import { ProductCard } from "../components/ProductCard";
import { useLang } from "../contexts/LanguageContext";
import { backend } from "../lib/backendSingleton";
import { formLabels, metalLabels } from "../lib/translations";

export function CatalogPage() {
  const { lang, t } = useLang();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [metalFilter, setMetalFilter] = useState<string>("all");
  const [formFilter, setFormFilter] = useState<string>("all");
  const [search, setSearch] = useState("");

  useEffect(() => {
    backend
      .listActiveProducts()
      .then((p) => {
        setProducts(p);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const filtered = products.filter((p) => {
    const matchMetal = metalFilter === "all" || p.metalType === metalFilter;
    const matchForm = formFilter === "all" || p.form === formFilter;
    const name = lang === "hi" ? p.nameHi : p.nameEn;
    const matchSearch =
      search === "" || name.toLowerCase().includes(search.toLowerCase());
    return matchMetal && matchForm && matchSearch;
  });

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero */}
      <div className="bg-gradient-to-r from-slate-900 to-slate-700 text-white py-12 px-4">
        <div className="max-w-7xl mx-auto">
          <h1 className="text-3xl md:text-4xl font-bold mb-2">
            {t.browseMetals}
          </h1>
          <p className="text-slate-300 text-lg">{t.tagline}</p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Filters */}
        <div className="bg-white rounded-xl border border-gray-200 p-4 mb-6 flex flex-col sm:flex-row gap-3">
          <div className="flex-1 relative">
            <Search
              className="absolute left-3 top-2.5 text-gray-400"
              size={18}
            />
            <input
              type="text"
              placeholder={t.searchProducts}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-orange-400"
            />
          </div>
          <select
            data-ocid="catalog.metal_type.select"
            value={metalFilter}
            onChange={(e) => setMetalFilter(e.target.value)}
            className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400 bg-white"
          >
            <option value="all">{t.allTypes}</option>
            {Object.values(MetalType).map((m) => (
              <option key={m} value={m}>
                {metalLabels[m]?.[lang] ?? m}
              </option>
            ))}
          </select>
          <select
            data-ocid="catalog.form.select"
            value={formFilter}
            onChange={(e) => setFormFilter(e.target.value)}
            className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400 bg-white"
          >
            <option value="all">{t.allForms}</option>
            {Object.values(ProductForm).map((f) => (
              <option key={f} value={f}>
                {formLabels[f]?.[lang] ?? f}
              </option>
            ))}
          </select>
        </div>

        {loading ? (
          <div className="text-center py-16 text-slate-500">
            <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-orange-500 mx-auto mb-4" />
            {t.loading}
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-16">
            <span className="text-6xl">🔩</span>
            <p className="mt-4 text-slate-500 text-lg">{t.noProducts}</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filtered.map((p, i) => (
              <ProductCard key={p.id.toString()} product={p} index={i + 1} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
