import { Outlet, useLocation } from "react-router-dom";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import { useAuth } from "./context/AuthContext";
import { supabase } from "./lib/supabaseClient";

export default function App() {

  supabase.auth.onAuthStateChange((event, session) => {
  if (event === "SIGNED_OUT") {
    // عند تسجيل الخروج
    localStorage.removeItem("supabase.auth.token");
  } else if (event === "TOKEN_REFRESHED" || event === "SIGNED_IN") {
    // تحديث التوكن تلقائيًا
    localStorage.setItem("supabase.auth.token", JSON.stringify(session));
  } else if (event === "USER_DELETED") {
    // حذف الحساب
    localStorage.clear();
  }
});

  const location = useLocation();
  const { loading } = useAuth();

  // ✅ إخفاء الشريط العلوي والتذييل في صفحات تسجيل الدخول والتسجيل
  const hideLayout =
    location.pathname === "/login" || location.pathname === "/signup";

  if (loading)
    return (
      <div className="flex items-center justify-center min-h-screen text-indigo-500">
        <div className="w-10 h-10 border-4 border-indigo-400 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );

  return (
    <div
      className="min-h-screen flex flex-col text-white"
      style={{
        background:
          "linear-gradient(135deg, #0f172a 0%, #1e1b4b 50%, #020617 100%)",
      }}
    >
      {/* ✅ الشريط العلوي */}
      {!hideLayout && <Navbar />}

      {/* 🧩 محتوى الصفحة */}
      <main className="flex-grow pt-20">
        <Outlet />
      </main>

      {/* ✅ التذييل */}
      {!hideLayout && <Footer />}
    </div>
  );
}
