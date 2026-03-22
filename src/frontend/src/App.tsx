import { useEffect, useState } from "react";
import { Navbar } from "./components/Navbar";
import { CartProvider } from "./contexts/CartContext";
import { LanguageProvider } from "./contexts/LanguageContext";
import { CartPage } from "./pages/CartPage";
import { CatalogPage } from "./pages/CatalogPage";
import { CheckoutPage } from "./pages/CheckoutPage";
import { OrderConfirmationPage } from "./pages/OrderConfirmationPage";
import { ProductDetailPage } from "./pages/ProductDetailPage";
import { AdminDashboard } from "./pages/admin/AdminDashboard";
import { AdminLoginPage } from "./pages/admin/AdminLoginPage";
import { AdminOrdersPage } from "./pages/admin/AdminOrdersPage";
import { AdminProductsPage } from "./pages/admin/AdminProductsPage";

function useRoute() {
  const [path, setPath] = useState(window.location.pathname);
  useEffect(() => {
    const handler = () => setPath(window.location.pathname);
    window.addEventListener("popstate", handler);
    return () => window.removeEventListener("popstate", handler);
  }, []);
  return path;
}

const ADMIN_PATHS = [
  "/admin",
  "/admin/dashboard",
  "/admin/products",
  "/admin/orders",
];

export default function App() {
  const path = useRoute();

  const isAdminPage = ADMIN_PATHS.some(
    (p) => path === p || path.startsWith(`${p}/`),
  );

  // Route matching
  let page: React.ReactNode = null;

  if (path === "/") {
    page = <CatalogPage />;
  } else if (path.startsWith("/product/")) {
    const id = path.replace("/product/", "");
    page = <ProductDetailPage productId={BigInt(id)} />;
  } else if (path === "/cart") {
    page = <CartPage />;
  } else if (path === "/checkout") {
    page = <CheckoutPage />;
  } else if (path.startsWith("/order-confirmation/")) {
    const id = path.replace("/order-confirmation/", "");
    page = <OrderConfirmationPage orderId={BigInt(id)} />;
  } else if (path === "/admin") {
    page = <AdminLoginPage />;
  } else if (path === "/admin/dashboard") {
    page = <AdminDashboard />;
  } else if (path === "/admin/products") {
    page = <AdminProductsPage />;
  } else if (path === "/admin/orders") {
    page = <AdminOrdersPage />;
  } else {
    page = <CatalogPage />;
  }

  return (
    <LanguageProvider>
      <CartProvider>
        {!isAdminPage && <Navbar />}
        {page}
      </CartProvider>
    </LanguageProvider>
  );
}
