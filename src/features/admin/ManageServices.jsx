import { useEffect, useState } from "react";
import { supabase } from "../../lib/supabaseClient";
import { useAuth } from "../../context/AuthContext";
import { useNavigate } from "react-router-dom";
import { toast } from "react-hot-toast";
import { Wrench, PlusCircle, Trash2, Edit3, Loader2 } from "lucide-react";

export default function ManageServices() {
  const { user, profile, loading } = useAuth();
  const navigate = useNavigate();

  const [services, setServices] = useState([]);
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState({ name: "", category_id: "", base_price: "" });
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);
  const [loadingData, setLoadingData] = useState(true);

  // 🔐 Only admin
  useEffect(() => {
    if (!loading && !user) navigate("/login");
  }, [loading, user, navigate]);

  useEffect(() => {
    if (profile && profile.role !== "admin") navigate("/");
  }, [profile, navigate]);

  // 📦 Load data
  useEffect(() => {
    (async () => {
      try {
        const [{ data: serv }, { data: cats }] = await Promise.all([
          supabase
            .from("services")
            .select("id,name,base_price,active,created_at,category_id,categories(name)")
            .order("created_at", { ascending: false }),
          supabase.from("categories").select("id,name").order("name"),
        ]);
        setServices(serv || []);
        setCategories(cats || []);
      } catch (err) {
        console.error(err);
        toast.error("Error loading services");
      } finally {
        setLoadingData(false);
      }
    })();
  }, []);

  // 💾 Add or Update service
  async function handleSave(e) {
    e.preventDefault();
    if (!form.name || !form.category_id) {
      toast.error("Please fill all required fields");
      return;
    }

    try {
      setSaving(true);
      if (editing) {
        const { error } = await supabase
          .from("services")
          .update({
            name: form.name.trim(),
            base_price: parseFloat(form.base_price) || 0,
            category_id: form.category_id,
          })
          .eq("id", editing);
        if (error) throw error;
        toast.success("✅ Service updated successfully");
      } else {
        const { error } = await supabase.from("services").insert([
          {
            name: form.name.trim(),
            base_price: parseFloat(form.base_price) || 0,
            category_id: form.category_id,
            active: true,
          },
        ]);
        if (error) throw error;
        toast.success("✅ Service added successfully");
      }

      setForm({ name: "", category_id: "", base_price: "" });
      setEditing(null);
      const { data } = await supabase
        .from("services")
        .select("id,name,base_price,active,created_at,category_id,categories(name)")
        .order("created_at", { ascending: false });
      setServices(data || []);
    } catch (err) {
      console.error(err);
      toast.error("Error saving service");
    } finally {
      setSaving(false);
    }
  }

  // 🗑️ Delete service
  async function handleDelete(id) {
    if (!confirm("Are you sure you want to delete this service?")) return;
    try {
      const { error } = await supabase.from("services").delete().eq("id", id);
      if (error) throw error;
      setServices((prev) => prev.filter((s) => s.id !== id));
      toast.success("🗑️ Service deleted");
    } catch (err) {
      console.error(err);
      toast.error("Error deleting service");
    }
  }

  // ✏️ Edit mode
  function handleEdit(service) {
    setEditing(service.id);
    setForm({
      name: service.name,
      category_id: service.category_id,
      base_price: service.base_price,
    });
  }

  if (loadingData)
    return (
      <div className="min-h-screen grid place-items-center bg-slate-950 text-white">
        <Loader2 className="animate-spin" size={32} />
      </div>
    );

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-indigo-950 to-slate-900 text-white px-4 py-10">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-4xl font-extrabold bg-gradient-to-r from-indigo-400 to-purple-400 text-transparent bg-clip-text">
              Manage Services
            </h1>
            <p className="text-gray-400 mt-1">
              Add, edit or delete available services
            </p>
          </div>
          <Wrench className="text-indigo-400" size={40} />
        </div>

        {/* Form */}
        <form
          onSubmit={handleSave}
          className="bg-white/10 backdrop-blur-xl border border-white/10 rounded-2xl p-6 mb-10 grid gap-4 sm:grid-cols-3"
        >
          <input
            type="text"
            placeholder="Service name"
            className="px-4 py-2 rounded-lg bg-white/10 border border-white/20 focus:border-indigo-400 outline-none text-white placeholder-gray-400"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
          />
          <select
            className="px-4 py-2 rounded-lg bg-white/10 border border-white/20 focus:border-indigo-400 outline-none text-white"
            value={form.category_id}
            onChange={(e) => setForm({ ...form, category_id: e.target.value })}
          >
            <option value="">Select Category</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id} className="bg-slate-900">
                {c.name}
              </option>
            ))}
          </select>
          <input
            type="number"
            step="0.01"
            placeholder="Base price"
            className="px-4 py-2 rounded-lg bg-white/10 border border-white/20 focus:border-indigo-400 outline-none text-white placeholder-gray-400"
            value={form.base_price}
            onChange={(e) => setForm({ ...form, base_price: e.target.value })}
          />

          <button
            type="submit"
            disabled={saving}
            className="sm:col-span-3 mt-2 bg-indigo-600 hover:bg-indigo-700 transition-all py-2 rounded-lg font-semibold flex items-center justify-center gap-2 disabled:opacity-60"
          >
            <PlusCircle size={18} />
            {saving ? "Saving..." : editing ? "Update Service" : "Add Service"}
          </button>
        </form>

        {/* Services Table */}
        <div className="bg-white/10 backdrop-blur-xl border border-white/10 rounded-2xl overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-white/20 text-gray-400 text-sm">
                <th className="p-3">Service</th>
                <th className="p-3">Category</th>
                <th className="p-3">Price</th>
                <th className="p-3">Active</th>
                <th className="p-3">Created</th>
                <th className="p-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {services.length === 0 ? (
                <tr>
                  <td
                    colSpan="6"
                    className="text-center text-gray-400 py-6 text-sm"
                  >
                    No services available.
                  </td>
                </tr>
              ) : (
                services.map((s) => (
                  <tr
                    key={s.id}
                    className="border-b border-white/10 hover:bg-white/5 transition"
                  >
                    <td className="p-3">{s.name}</td>
                    <td className="p-3">{s.categories?.name || "—"}</td>
                    <td className="p-3 text-gray-300">
                      ${s.base_price?.toFixed(2) || "0.00"}
                    </td>
                    <td className="p-3">
                      {s.active ? (
                        <span className="text-green-400 text-sm">Yes</span>
                      ) : (
                        <span className="text-gray-400 text-sm">No</span>
                      )}
                    </td>
                    <td className="p-3 text-gray-400 text-sm">
                      {new Date(s.created_at).toLocaleDateString()}
                    </td>
                    <td className="p-3 text-right flex gap-2 justify-end">
                      <button
                        onClick={() => handleEdit(s)}
                        className="p-1.5 rounded bg-indigo-600 hover:bg-indigo-700"
                      >
                        <Edit3 size={16} />
                      </button>
                      <button
                        onClick={() => handleDelete(s.id)}
                        className="p-1.5 rounded bg-red-600 hover:bg-red-700"
                      >
                        <Trash2 size={16} />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
