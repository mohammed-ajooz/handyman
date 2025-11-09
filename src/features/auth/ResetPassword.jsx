import { useState } from "react";
import { supabase } from "../../lib/supabaseClient"; // تأكد من مسار supabaseClient
import { useNavigate } from "react-router-dom"; // للتوجيه بعد النجاح

export default function ResetPassword() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const navigate = useNavigate();

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(null);

    try {
      if (!email.includes("@") || !email.includes(".")) {
  setError("Please enter a valid email address.");
  setLoading(false);
  return;
}

      // إرسال رابط إعادة تعيين كلمة المرور عبر البريد الإلكتروني باستخدام Supabase
      const { error } = await supabase.auth.resetPasswordForEmail(email);

      if (error) {
        throw error;
      }

      setSuccess(" ✅ A reset link has been sent to your email.");
      setEmail(""); // تفريغ الحقل بعد الإرسال

      // إعادة التوجيه إلى صفحة تسجيل الدخول بعد فترة قصيرة (مثلاً 3 ثواني)
      setTimeout(() => {
        navigate("/login");
      }, 3000);
    } catch (error) {
      setError("error by sending reset link. Please try again.");
      console.error("Error resetting password:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-lg mx-auto my-10 p-5 bg-blue-900 shadow-md rounded-md">
      <h2 className="text-2xl font-bold mb-4">   Reset Password    </h2>
      {error && <p className="text-red-500">{error}</p>}
      {success && <p className="text-green-500">{success}</p>}
      <form onSubmit={handleResetPassword}>
        <div className="mb-4">
          <label htmlFor="email" className="block text-sm font-medium">  Email</label>
          <input
            type="email"
            id="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full p-2 border border-gray-300  rounded-md  text-blue-900"
            required
          />
        </div>

        <button
          type="submit"
          className="w-full p-2 bg-indigo-700 text-white rounded-md"
          disabled={loading}
        >
          {loading ? "Sending Link ...." : "SEND RESET LINK"}
        </button>
      </form>
    </div>
  );
}
