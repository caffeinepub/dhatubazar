import { LayoutDashboard, LogOut, Package, ShoppingBag } from "lucide-react";
import type React from "react";
import { useEffect, useState } from "react";
import { useLang } from "../../contexts/LanguageContext";
import { useInternetIdentity } from "../../hooks/useInternetIdentity";
import { backend } from "../../lib/backendSingleton";
import { navigate } from "../../lib/router";

export function AdminLayout({ children }: { children: React.ReactNode }) {
  const { identity, clear } = useInternetIdentity();
  const { t } = useLang();
  const [checking, setChecking] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);

  const isAuthenticated = identity && !identity.getPrincipal().isAnonymous();

  useEffect(() => {
    if (!isAuthenticated) {
      navigate("/admin");
      return;
    }
    backend
      .isCallerAdmin()
      .then((admin) => {
        if (!admin) navigate("/admin");
        setIsAdmin(admin);
        setChecking(false);
      })
      .catch(() => {
        navigate("/admin");
      });
    // biome-ignore lint/correctness/useExhaustiveDependencies: check on mount
  }, [isAuthenticated]);

  if (checking)
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-orange-500" />
      </div>
    );

  if (!isAdmin) return null;

  const currentPath = window.location.pathname;

  const navItems = [
    { path: "/admin/dashboard", label: t.dashboard, icon: LayoutDashboard },
    { path: "/admin/products", label: t.products, icon: Package },
    { path: "/admin/orders", label: t.orders, icon: ShoppingBag },
  ];

  return (
    <div className="min-h-screen bg-gray-50 flex">
      <div className="w-56 bg-slate-900 text-white flex flex-col">
        <div className="p-4 border-b border-slate-700">
          <div className="flex items-center gap-2 font-bold text-orange-400">
            <Package size={20} />
            {t.appName}
          </div>
          <p className="text-xs text-slate-400 mt-1">{t.adminPanel}</p>
        </div>
        <nav className="flex-1 p-3 space-y-1">
          {navItems.map(({ path, label, icon: Icon }) => (
            <button
              key={path}
              type="button"
              data-ocid={`admin.${path.split("/").pop()}_link`}
              onClick={() => navigate(path)}
              className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors ${
                currentPath === path
                  ? "bg-orange-500 text-white"
                  : "text-slate-300 hover:bg-slate-800"
              }`}
            >
              <Icon size={18} />
              {label}
            </button>
          ))}
        </nav>
        <div className="p-3 border-t border-slate-700">
          <button
            type="button"
            onClick={() => {
              clear();
              navigate("/");
            }}
            className="w-full flex items-center gap-2 px-3 py-2 text-slate-400 hover:text-white text-sm rounded-lg hover:bg-slate-800"
          >
            <LogOut size={16} />
            {t.logout}
          </button>
        </div>
      </div>
      <div className="flex-1 overflow-auto">{children}</div>
    </div>
  );
}
