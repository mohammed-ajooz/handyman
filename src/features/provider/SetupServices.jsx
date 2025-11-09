import { useEffect, useMemo, useState } from "react";
import { supabase } from "../../lib/supabaseClient";
import { useAuth } from "../../context/AuthContext";
import { useNavigate } from "react-router-dom";
import { toast } from "react-hot-toast";

export default function SetupServices() {
  const navigate = useNavigate();
  const { user, profile, loading } = useAuth();

  const [categories, setCategories] = useState([]);
  const [services, setServices] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState("");
  const [selectedServices, setSelectedServices] = useState([]);
  const [bio, setBio] = useState("");
  const [saving, setSaving] = useState(false);

  const ready = useMemo(() => !!user && !loading, [user, loading]);

  // 🧭 تحميل التصنيفات (Categories)
  useEffect(() => {
    (async () => {
      const { data, error } = await supabase
        .from("categories")
        .select("id,name")
        .order("name", { ascending: true });

      if (error) {
        console.error(error);
        return;
      }

      const normalized = (data || []).map((c) => ({
        ...c,
        id: String(c.id),
      }));
      setCategories(normalized);
    })();
  }, []);

  // 🔄 تحميل الخدمات بناءً على التصنيف المحدد
  useEffect(() => {
    if (!selectedCategory) {
      setServices([]);
      return;
    }
    (async () => {
      const { data, error } = await supabase
        .from("services")
        .select("id,name,base_price,category_id")
        .eq("category_id", selectedCategory)
        .order("name", { ascending: true });

      if (error) {
        console.error(error);
        return;
      }

      const normalized = (data || []).map((s) => ({
        ...s,
        id: String(s.id),
        category_id: String(s.category_id),
      }));
      setServices(normalized);
    })();
  }, [selectedCategory]);

  // ✅ توجيه مباشر إن كان أكمل مسبقًا
  useEffect(() => {
    if (profile?.step_status === "onboarding_done") navigate("/provider/dashboard");
  }, [profile, navigate]);

  if (!ready) {
    return (
      <div className="min-h-screen grid place-items-center bg-slate-950 text-white">
        <div className="animate-pulse text-gray-300">Loading…</div>
      </div>
    );
  }

  // 🧮 تحديد الخدمة أو إلغاءها
  function toggleService(service) {
    setSelectedServices((prev) => {
      const exists = prev.find((s) => s.id === service.id);
      if (exists) {
        return prev.filter((s) => s.id !== service.id);
      } else {
        return [...prev, { ...service, custom_price: Number(service.base_price) || 0 }];
      }
    });
  }

  // 💾 حفظ الإعدادات
  async function saveSetup(e) {
    e.preventDefault();

    if (selectedServices.length === 0) {
      toast.error("Please select at least one service.");
      return;
    }

    try {
      setSaving(true);

      // 🧹 نحذف أي خدمات قديمة
      await supabase.from("provider_services").delete().eq("provider_id", user.id);

      // 💾 إدخال الخدمات الجديدة
      const insertData = selectedServices.map((s) => ({
        provider_id: user.id,
        service_id: s.id,
        custom_price: Number(s.custom_price) || 0,
        description: bio,
        active: true,
      }));

      const { error: insertError } = await supabase
        .from("provider_services")
        .insert(insertData);

      if (insertError) throw insertError;

      // ✅ تحديث حالة الحرفي
      const { error: updateError } = await supabase
        .from("profiles")
        .update({
          bio,
          step_status: "onboarding_done",
          verified: true,
        })
        .eq("id", user.id);

      if (updateError) throw updateError;

      toast.success("✅ Setup completed!");
      navigate("/provider/dashboard");
    } catch (err) {
      console.error(err);
      toast.error(err.message || "Could not save setup.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-indigo-950 to-slate-900 text-white">
      <div className="max-w-3xl mx-auto px-4 py-12">
        {/* 🔹 العنوان */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-extrabold bg-gradient-to-r from-indigo-400 to-purple-400 text-transparent bg-clip-text">
            Setup your services
          </h1>
          <p className="text-gray-300 mt-2">
            Hi {profile?.full_name || "there"} 👋 — tell customers what you can do!
          </p>
        </div>

        <form
          onSubmit={saveSetup}
          className="bg-white/10 backdrop-blur-xl border border-white/10 rounded-2xl p-6 md:p-8 space-y-6"
        >
          {/* Bio */}
          <div>
            <label className="block text-sm mb-1 text-gray-300">
              About your work *
            </label>
            <textarea
              rows="3"
              className="w-full px-4 py-2 rounded-lg bg-white/10 border border-white/20 focus:border-indigo-400 outline-none text-white placeholder-gray-400 resize-none"
              placeholder="Describe your skills, experience, or specialization"
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              required
            />
          </div>

          {/* Category */}
          <div>
            <label className="block text-sm mb-1 text-gray-300">
              Choose a category *
            </label>

            {categories.length === 0 ? (
              <div className="p-4 border border-white/20 rounded-xl bg-white/5 text-gray-400 text-center">
                No categories available yet.
              </div>
            ) : (
              <select
                className="w-full px-4 py-2 rounded-lg bg-white/10 border border-white/20 focus:border-indigo-400 outline-none text-white"
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                required
              >
                <option value="" className="bg-slate-900">
                  Select a category
                </option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id} className="bg-slate-900">
                    {c.name}
                  </option>
                ))}
              </select>
            )}
          </div>

          {/* Services List */}
          {selectedCategory && (
            <div>
              <label className="block text-sm mb-2 text-gray-300">
                Select your services
              </label>

              {services.length === 0 ? (
                <div className="p-4 border border-white/20 rounded-xl bg-white/5 text-gray-400 text-center">
                  No services available in this category yet.
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {services.map((s) => {
                    const selected = selectedServices.find((x) => x.id === s.id);
                    return (
                      <div
                        key={s.id}
                        onClick={() => toggleService(s)}
                        className={`p-4 border rounded-xl cursor-pointer transition ${
                          selected
                            ? "bg-indigo-600/30 border-indigo-400"
                            : "bg-white/5 border-white/20 hover:border-indigo-400"
                        }`}
                      >
                        <p className="font-semibold">{s.name}</p>
                        <p className="text-sm text-gray-400">
                          Base price: ${s.base_price}
                        </p>

                        {selected && (
                          <div
                            className="mt-2"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <input
                              type="number"
                              min="0"
                              step="0.01"
                              className="w-full px-3 py-1.5 rounded bg-white/10 border border-white/20 text-white"
                              value={selected.custom_price}
                              onChange={(e) =>
                                setSelectedServices((prev) =>
                                  prev.map((sv) =>
                                    sv.id === s.id
                                      ? { ...sv, custom_price: Number(e.target.value) }
                                      : sv
                                  )
                                )
                              }
                              placeholder="Your custom price"
                            />
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* Actions */}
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
              onClick={() => navigate("/provider/dashboard")}
              className="flex-1 border border-white/30 hover:border-white/50 transition-all py-2 rounded-lg font-semibold"
            >
              Skip for now
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
