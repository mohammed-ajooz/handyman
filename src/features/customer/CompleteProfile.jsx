import { useEffect, useMemo, useState } from "react";
import { supabase } from "../../lib/supabaseClient";
import { useAuth } from "../../context/AuthContext";
import { useNavigate } from "react-router-dom";
import { toast } from "react-hot-toast";

export default function CompleteProfile() {
  console.log("Rendering CompleteProfile");
  const navigate = useNavigate();
  const { user, profile, loading } = useAuth();

  const [form, setForm] = useState({
    full_name: "",
    phone: "",
    country_id: "",
    city_id: "",
    address_line1: "",
  });

  const [countries, setCountries] = useState([]);
  const [cities, setCities] = useState([]);
  const [saving, setSaving] = useState(false);
  const ready = useMemo(() => !!user && !loading, [user, loading]);

  // 🧭 تحميل الدول عند بداية الصفحة
  useEffect(() => {
    (async () => {
      const { data, error } = await supabase
        .from("countries")
        .select("id,name")
        .order("name");
      if (!error) setCountries(data || []);
    })();
  }, []);

  // 🧠 تعبئة البيانات الحالية من الملف الشخصي
  useEffect(() => {
    if (!ready) return;
    if (!profile) return;

    setForm((f) => ({
      ...f,
      full_name: profile.full_name || "",
      phone: profile.phone || "",
      country_id: profile.country_id || "",
      city_id: profile.city_id || "",
      address_line1: profile.address_line1 || "",
    }));

    // تحميل المدن إذا الدولة محددة مسبقًا
    if (profile?.country_id) {
      (async () => {
        const { data } = await supabase
          .from("cities")
          .select("id,name")
          .eq("country_id", profile.country_id)
          .order("name");
        setCities(data || []);
      })();
    }
  }, [ready, profile]);

  // 🔄 تحميل المدن عند تغيير الدولة
  useEffect(() => {
    if (!form.country_id) {
      setCities([]);
      setForm((f) => ({ ...f, city_id: "" }));
      return;
    }
    (async () => {
      const { data, error } = await supabase
        .from("cities")
        .select("id,name")
        .eq("country_id", form.country_id)
        .order("name");
      if (!error) setCities(data || []);
    })();
  }, [form.country_id]);

  // ✅ لو أكمل مسبقًا → توجيه مباشر
  useEffect(() => {
    if (profile?.step_status === "profile_done")
     if(profile?.role === "customer")
      navigate("/customer/dashboard");
    else if(profile?.role === "provider")
      navigate("/provider/dashboard");
     
  }, [profile, navigate]);

  if (!ready) {
    return (
      <div className="min-h-screen grid place-items-center bg-slate-950 text-white">
        <div className="animate-pulse text-gray-300">Loading…</div>
      </div>
    );
  }

  // 💾 حفظ البيانات
  async function saveProfile(e) {
    e.preventDefault();
    if (
      !form.full_name.trim() ||
      !form.phone.trim() ||
      !form.country_id ||
      !form.city_id ||
      !form.address_line1.trim()
    ) {
      toast.error("Please fill all required fields.");
      return;
    }

    try {
      setSaving(true);
      const { error } = await supabase
        .from("profiles")
        .update({
          full_name: form.full_name.trim(),
          phone: form.phone.trim(),
          country_id: form.country_id,
          city_id: form.city_id,
          address_line1: form.address_line1.trim(),
          step_status: "profile_done",
          verified: true,
        })
        .eq("id", user.id);

      if (error) throw error;

      toast.success("✅ Profile completed!");
      navigate("/dashboard");
    } catch (err) {
      console.error(err);
      toast.error(err.message || "Could not save your profile.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-indigo-950 to-slate-900 text-white">
      <div className="max-w-2xl mx-auto px-4 py-12">
        {/* 🔹 العنوان */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-extrabold bg-gradient-to-r from-indigo-400 to-purple-400 text-transparent bg-clip-text">
            Complete your profile
          </h1>
          <p className="text-gray-300 mt-2">
            Hi {profile?.full_name || "there"} 👋 — just a few details to get you started.
          </p>
        </div>

        {/* 🧾 النموذج */}
        <form
          onSubmit={saveProfile}
          className="bg-white/10 backdrop-blur-xl border border-white/10 rounded-2xl p-6 md:p-8 space-y-5"
        >
          {/* Full Name */}
          <div>
            <label className="block text-sm mb-1 text-gray-300">Full Name *</label>
            <input
              type="text"
              className="w-full px-4 py-2 rounded-lg bg-white/10 border border-white/20 focus:border-indigo-400 outline-none text-white placeholder-gray-400"
              placeholder="Your full name"
              value={form.full_name}
              onChange={(e) => setForm({ ...form, full_name: e.target.value })}
              required
            />
          </div>

          {/* Phone */}
          <div>
            <label className="block text-sm mb-1 text-gray-300">Phone *</label>
            <input
              type="tel"
              className="w-full px-4 py-2 rounded-lg bg-white/10 border border-white/20 focus:border-indigo-400 outline-none text-white placeholder-gray-400"
              placeholder="+964 7xx xxx xxxx"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              required
            />
          </div>

          {/* Country */}
          <div>
            <label className="block text-sm mb-1 text-gray-300">Country *</label>
            <select
              className="w-full px-4 py-2 rounded-lg bg-white/10 border border-white/20 focus:border-indigo-400 outline-none text-white"
              value={form.country_id}
              onChange={(e) => setForm({ ...form, country_id: e.target.value, city_id: "" })}
              required
            >
              <option value="" className="bg-slate-900">
                Select a country
              </option>
              {countries.map((c) => (
                <option key={c.id} value={c.id} className="bg-slate-900">
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          {/* City */}
          <div>
            <label className="block text-sm mb-1 text-gray-300">City *</label>
            <select
              className="w-full px-4 py-2 rounded-lg bg-white/10 border border-white/20 focus:border-indigo-400 outline-none text-white"
              value={form.city_id}
              onChange={(e) => setForm({ ...form, city_id: e.target.value })}
              disabled={!form.country_id}
              required
            >
              <option value="" className="bg-slate-900">
                {form.country_id ? "Select a city" : "Select country first"}
              </option>
              {cities.map((c) => (
                <option key={c.id} value={c.id} className="bg-slate-900">
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          {/* Address */}
          <div>
            <label className="block text-sm mb-1 text-gray-300">Address *</label>
            <input
              type="text"
              className="w-full px-4 py-2 rounded-lg bg-white/10 border border-white/20 focus:border-indigo-400 outline-none text-white placeholder-gray-400"
              placeholder="Street / Area / Building"
              value={form.address_line1}
              onChange={(e) => setForm({ ...form, address_line1: e.target.value })}
              required
            />
          </div>

          {/* Buttons */}
          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <button
              type="submit"
              disabled={saving}
              className="flex-1 bg-indigo-600 hover:bg-indigo-700 transition-all py-2 rounded-lg font-semibold disabled:opacity-60"
            >
              {saving ? "Saving..." : "Save & Continue"}
            </button>
            <button
              type="button"
              onClick={() => navigate("/dashboard")}
              className="flex-1 border border-white/30 hover:border-white/50 transition-all py-2 rounded-lg font-semibold"
            >
              Skip for now
            </button>
          </div>

          <p className="text-xs text-gray-400 text-center">* Required fields</p>
        </form>
      </div>
    </div>
  );
}
