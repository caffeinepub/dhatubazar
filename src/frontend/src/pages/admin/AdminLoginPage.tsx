import { Package, Shield } from "lucide-react";
import { useEffect, useState } from "react";
import { useLang } from "../../contexts/LanguageContext";
import { useInternetIdentity } from "../../hooks/useInternetIdentity";
import { backend } from "../../lib/backendSingleton";
import { navigate } from "../../lib/router";

export function AdminLoginPage() {
  const { t } = useLang();
  const { identity, login } = useInternetIdentity();
  const [checking, setChecking] = useState(false);
  const [notAdmin, setNotAdmin] = useState(false);

  const isAuthenticated = identity && !identity.getPrincipal().isAnonymous();

  useEffect(() => {
    if (isAuthenticated) {
      setChecking(true);
      backend
        .isCallerAdmin()
        .then((isAdmin) => {
          if (isAdmin) {
            navigate("/admin/dashboard");
          } else {
            setNotAdmin(true);
          }
          setChecking(false);
        })
        .catch(() => setChecking(false));
    }
  }, [isAuthenticated]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 to-slate-700 flex items-center justify-center px-4">
      <div className="bg-white rounded-2xl shadow-xl p-8 max-w-sm w-full">
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-2 text-2xl font-bold text-slate-900 mb-2">
            <Package size={28} className="text-orange-500" />
            {t.appName}
          </div>
          <div className="flex items-center justify-center gap-2 text-slate-600">
            <Shield size={18} />
            <span>{t.adminLoginTitle}</span>
          </div>
        </div>

        {checking ? (
          <div className="text-center py-4">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-orange-500 mx-auto" />
            <p className="mt-2 text-slate-500 text-sm">{t.loading}</p>
          </div>
        ) : notAdmin ? (
          <div className="text-center">
            <p className="text-red-500 mb-4">{t.notAdmin}</p>
            <button
              type="button"
              onClick={() => navigate("/")}
              className="text-orange-600 hover:underline text-sm"
            >
              {t.backToCatalog}
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={login}
            className="w-full bg-orange-500 hover:bg-orange-600 text-white font-semibold py-3 rounded-xl transition-colors flex items-center justify-center gap-2"
          >
            <Shield size={20} />
            {t.loginWithII}
          </button>
        )}

        <button
          type="button"
          onClick={() => navigate("/")}
          className="w-full mt-4 text-slate-500 hover:text-slate-700 text-sm"
        >
          ← {t.backToCatalog}
        </button>
      </div>
    </div>
  );
}
