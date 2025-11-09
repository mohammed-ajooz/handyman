import { useState } from "react";
import { supabase } from "../../lib/supabaseClient";
import { Link, useNavigate } from "react-router-dom";
import { UserPlus } from "lucide-react";
import { toast } from "react-hot-toast";

export default function Signup() {
  const [form, setForm] = useState({
    full_name: "",
    email: "",
    password: "",
    role: "", // الافتراضي
  });
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  // 🧠 إنشاء الحساب
  async function handleSignup(e) {
    e.preventDefault();
    setLoading(true);
      if (!form.role) {
        toast.error("Please select a role to continue.");
        setLoading(false);
        return;
      }
    try {
      // التحقق هل البريد مسجل مسبقًا
      const { data: existing, error: checkError } = await supabase.rpc(
        "check_email_exists",
        { target_email: form.email.trim() }
      );

      if (checkError) console.warn(checkError);

      if (existing && existing.length > 0) {
        const userExists = existing[0];
        if (userExists.verified) {
          toast("🔒 This email is already registered. Please login.");
          navigate("/login");
          setLoading(false);
          return;
        } else {
          toast("📩 This email is registered but not verified. Check your inbox.");
          navigate(`/verify-email?email=${encodeURIComponent(form.email)}`);
          setLoading(false);
          return;
        }
      }

      // 🧾 إنشاء الحساب الجديد مع الدور المحدد
      const { data, error } = await supabase.auth.signUp({
        email: form.email.trim(),
        password: form.password,
        options: {
          data: {
            full_name: form.full_name,
            role: form.role, // 👈 هنا يتم تمرير الدور
          },
        },
      });

      if (error) {
        toast.error(error.message);
        setLoading(false);
        return;
      }

      // 📧 إرسال بريد التفعيل
      if (!data?.session) {
        toast("📩 Please check your email to confirm your account.");
        navigate(`/verify-email?email=${encodeURIComponent(form.email)}`);
      } else {
        toast.success("🎉 Account created successfully!");
        navigate("/dashboard");
      }
    } catch (err) {
      console.error("Signup error:", err);
      toast.error("Unexpected error occurred.");
    } finally {
      setLoading(false);
    }
  }

  // 🎨 واجهة التسجيل
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-950 via-indigo-950 to-slate-900 text-white px-4">
      <div className="bg-white/10 backdrop-blur-xl border border-white/10 p-8 rounded-2xl w-full max-w-md shadow-lg">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-extrabold bg-gradient-to-r from-indigo-400 to-purple-400 text-transparent bg-clip-text">
            HandyLink
          </h1>
          <p className="text-gray-400 mt-1">Create your free account 🛠️</p>
        </div>

        <form onSubmit={handleSignup} className="space-y-5">
          {/* الاسم الكامل */}
          <div>
            <label className="block text-sm mb-1 text-gray-300">Full Name</label>
            <input
              type="text"
              className="w-full px-4 py-2 rounded-lg bg-white/10 border border-white/20 focus:border-indigo-400 outline-none text-white placeholder-gray-400"
              placeholder="John Doe"
              value={form.full_name}
              onChange={(e) => setForm({ ...form, full_name: e.target.value })}
              required
            />
          </div>

          {/* البريد الإلكتروني */}
          <div>
            <label className="block text-sm mb-1 text-gray-300">Email</label>
            <input
              type="email"
              className="w-full px-4 py-2 rounded-lg bg-white/10 border border-white/20 focus:border-indigo-400 outline-none text-white placeholder-gray-400"
              placeholder="you@example.com"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              required
            />
          </div>

          {/* كلمة المرور */}
          <div>
            <label className="block text-sm mb-1 text-gray-300">Password</label>
            <input
              type="password"
              className="w-full px-4 py-2 rounded-lg bg-white/10 border border-white/20 focus:border-indigo-400 outline-none text-white placeholder-gray-400"
              placeholder="••••••••"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              required
            />
          </div>

          {/* تحديد الدور */}
          <div>
            <label className="block text-sm mb-2 text-gray-300">I’m registering as:</label>
            <div className="flex justify-between">
              <button
                type="button"
                onClick={() => setForm({ ...form, role: "customer" })}
                className={`flex-1 mx-1 py-2 rounded-lg border ${
                  form.role === "customer"
                    ? "bg-indigo-600 border-indigo-400 text-white"
                    : "bg-white/5 border-white/20 text-gray-300"
                }`}
              >
                👤 Customer
              </button>
              <button
                type="button"
                onClick={() => setForm({ ...form, role: "provider" })}
                className={`flex-1 mx-1 py-2 rounded-lg border ${
                  form.role === "provider"
                    ? "bg-indigo-600 border-indigo-400 text-white"
                    : "bg-white/5 border-white/20 text-gray-300"
                }`}
              >
                🧰 Handyman
              </button>
            </div>
          </div>

          {/* زر التسجيل */}
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-indigo-600 hover:bg-indigo-700 transition-all py-2 rounded-lg font-semibold flex items-center justify-center gap-2 disabled:opacity-60"
          >
            <UserPlus size={18} />
            {loading ? "Creating..." : "Sign Up"}
          </button>
        </form>

        <div className="text-center mt-6 text-sm text-gray-400">
          Already have an account?{" "}
          <Link
            to="/login"
            className="text-indigo-400 hover:text-indigo-300 font-semibold"
          >
            Login
          </Link>
        </div>
      </div>
    </div>
  );
}
