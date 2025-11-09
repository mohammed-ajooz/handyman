import { useState } from "react";
import { supabase } from "../../lib/supabaseClient";
import { useNavigate, Link } from "react-router-dom";
import { LogIn } from "lucide-react";
import { toast } from "react-hot-toast";
import { useSearchParams } from "react-router-dom";

export default function Login() {
  const [params] = useSearchParams();
  const prefillEmail = params.get("email") || "";

  const [email, setEmail] = useState(prefillEmail);
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  async function handleLogin(e) {
    e.preventDefault();
    setError("");
    setLoading(true);

    const { data :{ user }, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    setLoading(false);

    // 🧠 إذا Supabase أرجع خطأ بسبب التحقق من البريد
    if (error) {
      const msg = error.message.toLowerCase();

      if (
        msg.includes("email not confirmed") ||
        msg.includes("email_not_confirmed") ||
        msg.includes("confirm your email")
        // بعض الحالات ترجع هذه بدلاً من الرسالة الحقيقية
      ) {
        toast("📩 Please verify your email before logging in.", {
          icon: "⚠️",
          style: {
            borderRadius: "8px",
            background: "#1e1b4b",
            color: "#fff",
          },
        });
        // ✅ نوجّه المستخدم لصفحة التحقق مباشرة
        navigate("/verify-email");
        return;
      } else if (msg.includes("invalid login credentials")) {
        toast("❌ Invalid email or password. Please try again.", {
          icon: "⚠️",
          style: {
            borderRadius: "8px",
            background: "#1e1b4b",
            color: "#fff",
          },
        });
        setError("❌ Invalid email or password. Please try again.");
        return;
      }

      // أي خطأ آخر نعرضه بشكل عادي
      setError(error.message);
      return;
    }
    // ✅ نحصل على بيانات الملف الشخصي
    const { data: profile } = await supabase
      .from("profiles")
      .select("role, step_status")
      .eq("id", user.id)
      .single();

    // ✅ نوجّه حسب الدور
    if (profile?.role === "admin") {
          toast.success("🎉 Welcome back Admin!");

      navigate("/admin/dashboard");
    } else if (profile?.role === "provider") {
      if (profile.step_status !== "completed") {
        toast.success("🎉 Welcome back provider profile");
        navigate("/provider/complete-profile");
      } else {
        toast.success("🎉 Welcome back provider dashboard");
        navigate("/provider/dashboard");
      }
    } else {
      toast.success("🎉 Welcome back customer");
      navigate("/customer/dashboard");
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-950 via-indigo-950 to-slate-900 text-white px-4">
      <div className="bg-white/10 backdrop-blur-xl border border-white/10 p-8 rounded-2xl w-full max-w-md shadow-lg">
        {/* Logo */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-extrabold bg-gradient-to-r from-indigo-400 to-purple-400 text-transparent bg-clip-text">
            HandyLink
          </h1>
          <p className="text-gray-400 mt-1">Welcome back 👋</p>
        </div>

        {/* Login Form */}
        <form onSubmit={handleLogin} className="space-y-5">
          <div>
            <label className="block text-sm mb-1 text-gray-300">Email</label>
            <input
              type="email"
              className="w-full px-4 py-2 rounded-lg bg-white/10 border border-white/20 focus:border-indigo-400 outline-none text-white placeholder-gray-400"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div>
            <label className="block text-sm mb-1 text-gray-300">Password</label>
            <input
              type="password"
              className="w-full px-4 py-2 rounded-lg bg-white/10 border border-white/20 focus:border-indigo-400 outline-none text-white placeholder-gray-400"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          {error && (
            <p className="text-red-400 text-sm text-center bg-red-950/40 border border-red-700/50 rounded-lg py-2">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-indigo-600 hover:bg-indigo-700 transition-all py-2 rounded-lg font-semibold flex items-center justify-center gap-2 disabled:opacity-60"
          >
            <LogIn size={18} />
            {loading ? "Signing in..." : "Login"}
          </button>
        </form>

        {/* Footer Links */}
        <div className="text-center mt-6 text-sm text-gray-400">
          
          <Link
            to="/reset-password"
            className="text-indigo-400 hover:text-indigo-300 font-semibold"
          >
            Forgot password?
          </Link>
        </div>
        <div className="text-center mt-6 text-sm text-gray-400">
          Don’t have an account?{" "}
          <Link
            to="/signup"
            className="text-indigo-400 hover:text-indigo-300 font-semibold"
          >
            Sign up
          </Link>
        </div>
      </div>
    </div>
  );
}
