import { Pencil, Plus, Trash2, X } from "lucide-react";
import { useEffect, useState } from "react";
import type { Product } from "../../backend";
import { MetalType, ProductForm, Unit } from "../../backend";
import { useLang } from "../../contexts/LanguageContext";
import { backend } from "../../lib/backendSingleton";
import { formLabels, metalLabels } from "../../lib/translations";
import { AdminLayout } from "./AdminLayout";

const emptyProduct = (): Omit<Product, "id"> => ({
  nameEn: "",
  nameHi: "",
  metalType: MetalType.steel,
  form: ProductForm.sheet,
  grade: "",
  pricePerUnit: 0n,
  unit: Unit.kg,
  availableQuantity: 0n,
  minOrderQuantity: 1n,
  specifications: "",
  descriptionEn: "",
  descriptionHi: "",
  imageUrl: "",
  isActive: true,
});

export function AdminProductsPage() {
  const { lang, t } = useLang();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editProduct, setEditProduct] = useState<Product | null>(null);
  const [form, setForm] = useState<Omit<Product, "id">>(emptyProduct());
  const [saving, setSaving] = useState(false);

  const loadProducts = () => {
    backend.listActiveProducts().then((p) => {
      setProducts(p);
      setLoading(false);
    });
  };

  // biome-ignore lint/correctness/useExhaustiveDependencies: initial load only
  useEffect(() => {
    loadProducts();
  }, []);

  const openAdd = () => {
    setEditProduct(null);
    setForm(emptyProduct());
    setShowModal(true);
  };
  const openEdit = (p: Product) => {
    setEditProduct(p);
    setForm({ ...p });
    setShowModal(true);
  };
  const closeModal = () => setShowModal(false);

  const handleSave = async () => {
    setSaving(true);
    try {
      if (editProduct) {
        await backend.updateProduct(editProduct.id, {
          ...form,
          id: editProduct.id,
        });
      } else {
        await backend.createProduct({ ...form, id: 0n });
      }
      closeModal();
      loadProducts();
    } catch (err) {
      console.error(err);
      alert(t.error);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: bigint) => {
    if (!confirm("Delete this product?")) return;
    await backend.deleteProduct(id);
    loadProducts();
  };

  const inputClass =
    "w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400";

  return (
    <AdminLayout>
      <div className="p-6">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold text-slate-900">{t.products}</h1>
          <button
            type="button"
            data-ocid="admin.add_product.button"
            onClick={openAdd}
            className="flex items-center gap-2 bg-orange-500 hover:bg-orange-600 text-white px-4 py-2 rounded-lg text-sm font-medium"
          >
            <Plus size={18} /> {t.addProduct}
          </button>
        </div>

        {loading ? (
          <div className="flex justify-center py-16">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-orange-500" />
          </div>
        ) : (
          <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 border-b">
                <tr>
                  <th className="text-left px-4 py-3 text-slate-600">
                    {t.productName}
                  </th>
                  <th className="text-left px-4 py-3 text-slate-600">
                    {t.metalType}
                  </th>
                  <th className="text-left px-4 py-3 text-slate-600">
                    {t.form}
                  </th>
                  <th className="text-left px-4 py-3 text-slate-600">
                    {t.price}
                  </th>
                  <th className="text-left px-4 py-3 text-slate-600">
                    {t.availableQty}
                  </th>
                  <th className="px-4 py-3" />
                </tr>
              </thead>
              <tbody>
                {products.length === 0 ? (
                  <tr>
                    <td
                      colSpan={6}
                      className="text-center py-12 text-slate-400"
                    >
                      {t.noProducts}
                    </td>
                  </tr>
                ) : (
                  products.map((p, i) => (
                    <tr
                      key={p.id.toString()}
                      className="border-b hover:bg-gray-50"
                    >
                      <td className="px-4 py-3 font-medium">{p.nameEn}</td>
                      <td className="px-4 py-3 text-slate-600">
                        {metalLabels[p.metalType]?.[lang] ?? p.metalType}
                      </td>
                      <td className="px-4 py-3 text-slate-600">
                        {formLabels[p.form]?.[lang] ?? p.form}
                      </td>
                      <td className="px-4 py-3">
                        ₹
                        {(Number(p.pricePerUnit) / 100).toLocaleString("en-IN")}{" "}
                        / {p.unit}
                      </td>
                      <td className="px-4 py-3">
                        {p.availableQuantity.toString()} {p.unit}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex gap-2">
                          <button
                            type="button"
                            data-ocid={`admin.product.edit_button.${i + 1}`}
                            onClick={() => openEdit(p)}
                            className="text-blue-500 hover:text-blue-700"
                          >
                            <Pencil size={16} />
                          </button>
                          <button
                            type="button"
                            data-ocid={`admin.product.delete_button.${i + 1}`}
                            onClick={() => handleDelete(p.id)}
                            className="text-red-400 hover:text-red-600"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}

        {showModal && (
          <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
            <div
              data-ocid="admin.product.form.modal"
              className="bg-white rounded-2xl shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto"
            >
              <div className="flex items-center justify-between p-6 border-b">
                <h2 className="font-semibold text-slate-900">
                  {editProduct ? t.edit : t.addProduct}
                </h2>
                <button type="button" onClick={closeModal}>
                  <X size={20} />
                </button>
              </div>
              <div className="p-6 space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="nameEn"
                      className="block text-sm text-slate-600 mb-1"
                    >
                      {t.productName} (EN) *
                    </label>
                    <input
                      id="nameEn"
                      className={inputClass}
                      value={form.nameEn}
                      onChange={(e) =>
                        setForm({ ...form, nameEn: e.target.value })
                      }
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="nameHi"
                      className="block text-sm text-slate-600 mb-1"
                    >
                      {t.nameHi}
                    </label>
                    <input
                      id="nameHi"
                      className={inputClass}
                      value={form.nameHi}
                      onChange={(e) =>
                        setForm({ ...form, nameHi: e.target.value })
                      }
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="metalType"
                      className="block text-sm text-slate-600 mb-1"
                    >
                      {t.metalType}
                    </label>
                    <select
                      id="metalType"
                      className={inputClass}
                      value={form.metalType}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          metalType: e.target.value as MetalType,
                        })
                      }
                    >
                      {Object.values(MetalType).map((m) => (
                        <option key={m} value={m}>
                          {metalLabels[m]?.en ?? m}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label
                      htmlFor="form"
                      className="block text-sm text-slate-600 mb-1"
                    >
                      {t.form}
                    </label>
                    <select
                      id="form"
                      className={inputClass}
                      value={form.form}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          form: e.target.value as ProductForm,
                        })
                      }
                    >
                      {Object.values(ProductForm).map((f) => (
                        <option key={f} value={f}>
                          {formLabels[f]?.en ?? f}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <label
                      htmlFor="grade"
                      className="block text-sm text-slate-600 mb-1"
                    >
                      {t.grade}
                    </label>
                    <input
                      id="grade"
                      className={inputClass}
                      value={form.grade}
                      onChange={(e) =>
                        setForm({ ...form, grade: e.target.value })
                      }
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="pricePerUnit"
                      className="block text-sm text-slate-600 mb-1"
                    >
                      {t.pricePerUnit} *
                    </label>
                    <input
                      id="pricePerUnit"
                      className={inputClass}
                      type="number"
                      value={Number(form.pricePerUnit) / 100}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          pricePerUnit: BigInt(
                            Math.round(Number.parseFloat(e.target.value) * 100),
                          ),
                        })
                      }
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="unit"
                      className="block text-sm text-slate-600 mb-1"
                    >
                      {t.unit}
                    </label>
                    <select
                      id="unit"
                      className={inputClass}
                      value={form.unit}
                      onChange={(e) =>
                        setForm({ ...form, unit: e.target.value as Unit })
                      }
                    >
                      {Object.values(Unit).map((u) => (
                        <option key={u} value={u}>
                          {u}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="availableQty"
                      className="block text-sm text-slate-600 mb-1"
                    >
                      {t.availableQuantity}
                    </label>
                    <input
                      id="availableQty"
                      className={inputClass}
                      type="number"
                      value={Number(form.availableQuantity)}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          availableQuantity: BigInt(
                            Number.parseInt(e.target.value) || 0,
                          ),
                        })
                      }
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="minOrderQty"
                      className="block text-sm text-slate-600 mb-1"
                    >
                      {t.minOrderQty}
                    </label>
                    <input
                      id="minOrderQty"
                      className={inputClass}
                      type="number"
                      value={Number(form.minOrderQuantity)}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          minOrderQuantity: BigInt(
                            Number.parseInt(e.target.value) || 1,
                          ),
                        })
                      }
                    />
                  </div>
                </div>
                <div>
                  <label
                    htmlFor="specifications"
                    className="block text-sm text-slate-600 mb-1"
                  >
                    {t.specifications}
                  </label>
                  <textarea
                    id="specifications"
                    className={inputClass}
                    rows={2}
                    value={form.specifications}
                    onChange={(e) =>
                      setForm({ ...form, specifications: e.target.value })
                    }
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="descEn"
                      className="block text-sm text-slate-600 mb-1"
                    >
                      {t.description} (EN)
                    </label>
                    <textarea
                      id="descEn"
                      className={inputClass}
                      rows={2}
                      value={form.descriptionEn}
                      onChange={(e) =>
                        setForm({ ...form, descriptionEn: e.target.value })
                      }
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="descHi"
                      className="block text-sm text-slate-600 mb-1"
                    >
                      {t.descriptionHi}
                    </label>
                    <textarea
                      id="descHi"
                      className={inputClass}
                      rows={2}
                      value={form.descriptionHi}
                      onChange={(e) =>
                        setForm({ ...form, descriptionHi: e.target.value })
                      }
                    />
                  </div>
                </div>
                <div>
                  <label
                    htmlFor="imageUrl"
                    className="block text-sm text-slate-600 mb-1"
                  >
                    {t.imageUrl}
                  </label>
                  <input
                    id="imageUrl"
                    className={inputClass}
                    type="url"
                    value={form.imageUrl}
                    onChange={(e) =>
                      setForm({ ...form, imageUrl: e.target.value })
                    }
                  />
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="isActive"
                    checked={form.isActive}
                    onChange={(e) =>
                      setForm({ ...form, isActive: e.target.checked })
                    }
                    className="accent-orange-500"
                  />
                  <label htmlFor="isActive" className="text-sm text-slate-600">
                    {t.isActive}
                  </label>
                </div>
              </div>
              <div className="flex gap-3 p-6 border-t">
                <button
                  type="button"
                  data-ocid="admin.product.save_button"
                  onClick={handleSave}
                  disabled={saving}
                  className="flex-1 bg-orange-500 hover:bg-orange-600 disabled:opacity-60 text-white font-medium py-2 rounded-lg transition-colors"
                >
                  {saving ? t.loading : t.save}
                </button>
                <button
                  type="button"
                  data-ocid="admin.product.cancel_button"
                  onClick={closeModal}
                  className="flex-1 border border-gray-300 text-slate-700 font-medium py-2 rounded-lg hover:bg-gray-50"
                >
                  {t.cancel}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
