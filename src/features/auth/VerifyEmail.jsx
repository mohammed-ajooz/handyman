import { useState, useEffect } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { supabase } from "../../lib/supabaseClient";
import { Mail, RefreshCcw } from "lucide-react";
import { toast } from "react-hot-toast";

export default function VerifyEmail() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const email = (searchParams.get("email") || "").trim();
  const [loading, setLoading] = useState(false);
  const [resent, setResent] = useState(false);

  // ✅ نفحص حالة التفعيل من قاعدة البيانات مباشرة (بدون الاعتماد على الجلسة)
  useEffect(() => {
    if (!email) return;

    const interval = setInterval(async () => {
      try {
        const { data, error } = await supabase.rpc("check_email_exists", {
          target_email: email,
        });

        if (error) {
          console.warn("RPC check error:", error.message);
          return;
        }

        const row = Array.isArray(data) ? data[0] : null;
        if (row?.verified === true) {
          toast.success("✅ Email verified! Please log in.");
          // نحول مباشرة لصفحة الدخول مع تمرير الإيميل لملئه تلقائيًا
          navigate(`/login?email=${encodeURIComponent(email)}`);
        }
      } catch (e) {
        console.warn("Verification poll error:", e);
      }
    }, 5000); // كل 5 ثوانٍ

    return () => clearInterval(interval);
  }, [email, navigate]);

  // 📩 إعادة إرسال رابط التفعيل
  async function resendEmail() {
    try {
      setLoading(true);
      if (!email) {
        toast.error("Email not found. Please login again.");
        navigate("/login");
        return;
      }
      const { error } = await supabase.auth.resend({
        type: "signup",
        email,
      });
      if (error) {
        toast.error(error.message || "Could not resend email.");
      } else {
        setResent(true);
        toast.success("✅ Verification email sent again!");
      }
    } catch (err) {
      console.error(err);
      toast.error("Something went wrong while resending.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-slate-950 via-indigo-950 to-slate-900 text-white px-4">
      <div className="bg-white/10 backdrop-blur-xl border border-white/10 p-10 rounded-2xl w-full max-w-lg shadow-lg text-center">
        <Mail size={64} className="text-indigo-400 mx-auto mb-4 animate-pulse" />
        <h1 className="text-3xl font-extrabold mb-2">Verify your email 📩</h1>
        <p className="text-gray-300 mb-6 leading-relaxed">
          We’ve sent a confirmation link to <br />
          <span className="text-indigo-300 font-semibold">{email || "—"}</span>
        </p>

        <button
          onClick={resendEmail}
          disabled={loading || resent}
          className={`inline-flex items-center gap-2 px-6 py-3 rounded-lg font-semibold transition-all ${
            resent ? "bg-green-600 hover:bg-green-700" : "bg-indigo-600 hover:bg-indigo-700"
          } disabled:opacity-60`}
        >
          <RefreshCcw size={18} className={loading ? "animate-spin" : ""} />
          {resent ? "Verification Sent ✅" : loading ? "Sending..." : "Resend Email"}
        </button>

        <p className="text-sm text-gray-400 mt-6">
          Already verified?{" "}
          <span
            onClick={() => navigate(`/login?email=${encodeURIComponent(email)}`)}
            className="text-indigo-400 hover:text-indigo-300 cursor-pointer font-medium"
          >
            Log in
          </span>
        </p>
      </div>
    </div>
  );
}
