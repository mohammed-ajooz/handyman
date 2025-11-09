import { useEffect, useState } from "react";
import { supabase } from "../../lib/supabaseClient";
import { useAuth } from "../../context/AuthContext";
import { useNavigate } from "react-router-dom";
import { toast } from "react-hot-toast";
import { Layers, PlusCircle, Edit3, Trash2, Loader2 } from "lucide-react";

export default function ManageCategories() {
  const { user, profile, loading } = useAuth();
  const navigate = useNavigate();

  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState({ name: "", description: "" });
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

  // 📥 Load categories
  useEffect(() => {
    loadCategories();
  }, []);

  async function loadCategories() {
    try {
      const { data, error } = await supabase
        .from("categories")
        .select("id,name,description,active,created_at")
        .order("created_at", { ascending: false });
      if (error) throw error;
      setCategories(data || []);
    } catch (err) {
      console.error(err);
      toast.error("Error loading categories.");
    } finally {
      setLoadingData(false);
    }
  }

  // 💾 Add or Update category
  async function handleSave(e) {
    e.preventDefault();
    if (!form.name.trim()) {
      toast.error("Please enter category name.");
      return;
    }

    try {
      setSaving(true);
      if (editing) {
        const { error } = await supabase
          .from("categories")
          .update({
            name: form.name.trim(),
            description: form.description.trim(),
          })
          .eq("id", editing);
        if (error) throw error;
        toast.success("✅ Category updated");
      } else {
        const { error } = await supabase.from("categories").insert([
          {
            name: form.name.trim(),
            description: form.description.trim(),
            active: true,
          },
        ]);
        if (error) throw error;
        toast.success("✅ Category added");
      }

      setForm({ name: "", description: "" });
      setEditing(null);
      loadCategories();
    } catch (err) {
      console.error(err);
      toast.error("Error saving category.");
    } finally {
      setSaving(false);
    }
  }

  // ✏️ Edit mode
  function handleEdit(cat) {
    setEditing(cat.id);
    setForm({ name: cat.name, description: cat.description || "" });
  }

  // 🗑️ Delete category
  async function handleDelete(id) {
    if (!confirm("Are you sure you want to delete this category?")) return;
    try {
      const { error } = await supabase.from("categories").delete().eq("id", id);
      if (error) throw error;
      setCategories((prev) => prev.filter((c) => c.id !== id));
      toast.success("🗑️ Category deleted");
    } catch (err) {
      console.error(err);
      toast.error("Error deleting category.");
    }
  }

  if (loadingData)
    return (
      <div className="min-h-screen grid place-items-center bg-slate-950 text-white">
        <Loader2 className="animate-spin" size={32} />
      </div>
    );

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-indigo-950 to-slate-900 text-white px-4 py-10">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-4xl font-extrabold bg-gradient-to-r from-indigo-400 to-purple-400 text-transparent bg-clip-text">
              Manage Categories
            </h1>
            <p className="text-gray-400 mt-1">
              Add, edit or remove service categories
            </p>
          </div>
          <Layers className="text-indigo-400" size={40} />
        </div>

        {/* Form */}
        <form
          onSubmit={handleSave}
          className="bg-white/10 backdrop-blur-xl border border-white/10 rounded-2xl p-6 mb-10 grid gap-4 sm:grid-cols-2"
        >
          <input
            type="text"
            placeholder="Category name"
            className="px-4 py-2 rounded-lg bg-white/10 border border-white/20 focus:border-indigo-400 outline-none text-white placeholder-gray-400"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
          />
          <input
            type="text"
            placeholder="Short description"
            className="px-4 py-2 rounded-lg bg-white/10 border border-white/20 focus:border-indigo-400 outline-none text-white placeholder-gray-400"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
          />

          <button
            type="submit"
            disabled={saving}
            className="sm:col-span-2 mt-2 bg-indigo-600 hover:bg-indigo-700 transition-all py-2 rounded-lg font-semibold flex items-center justify-center gap-2 disabled:opacity-60"
          >
            <PlusCircle size={18} />
            {saving ? "Saving..." : editing ? "Update Category" : "Add Category"}
          </button>
        </form>

        {/* Categories Table */}
        <div className="bg-white/10 backdrop-blur-xl border border-white/10 rounded-2xl overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-white/20 text-gray-400 text-sm">
                <th className="p-3">Name</th>
                <th className="p-3">Description</th>
                <th className="p-3">Active</th>
                <th className="p-3">Created</th>
                <th className="p-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {categories.length === 0 ? (
                <tr>
                  <td
                    colSpan="5"
                    className="text-center text-gray-400 py-6 text-sm"
                  >
                    No categories available.
                  </td>
                </tr>
              ) : (
                categories.map((c) => (
                  <tr
                    key={c.id}
                    className="border-b border-white/10 hover:bg-white/5 transition"
                  >
                    <td className="p-3 font-semibold text-indigo-300">
                      {c.name}
                    </td>
                    <td className="p-3 text-gray-400">
                      {c.description || "—"}
                    </td>
                    <td className="p-3">
                      {c.active ? (
                        <span className="text-green-400 text-sm">Yes</span>
                      ) : (
                        <span className="text-gray-400 text-sm">No</span>
                      )}
                    </td>
                    <td className="p-3 text-gray-400 text-sm">
                      {new Date(c.created_at).toLocaleDateString()}
                    </td>
                    <td className="p-3 text-right flex gap-2 justify-end">
                      <button
                        onClick={() => handleEdit(c)}
                        className="p-1.5 rounded bg-indigo-600 hover:bg-indigo-700"
                      >
                        <Edit3 size={16} />
                      </button>
                      <button
                        onClick={() => handleDelete(c.id)}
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
