import { useEffect, useState } from "react";
import { supabase } from "../../lib/supabaseClient";
import { useAuth } from "../../context/AuthContext";
import { useNavigate } from "react-router-dom";
import { toast } from "react-hot-toast";
import { Shield, UserCog, Loader2, Edit3 } from "lucide-react";

export default function ManageUsers() {
  const { user, profile, loading } = useAuth();
  const navigate = useNavigate();
  const [users, setUsers] = useState([]);
  const [updating, setUpdating] = useState(null);

  // 🧭 حماية الصفحة للمشرفين فقط
  useEffect(() => {
    if (!loading && !user) navigate("/login");
  }, [loading, user, navigate]);

  useEffect(() => {
    if (profile && profile.role !== "admin") navigate("/");
  }, [profile, navigate]);

  // 📥 تحميل جميع المستخدمين
  useEffect(() => {
    (async () => {
      try {
        const { data, error } = await supabase
          .from("profiles")
          .select(
            "id, full_name, email, role, phone, verified, created_at, rating_avg"
          )
          .order("created_at", { ascending: false });

        if (error) throw error;
        setUsers(data || []);
      } catch (err) {
        console.error(err);
        toast.error("Error loading users list.");
      }
    })();
  }, []);

  // ✏️ تحديث الدور
  async function updateRole(userId, newRole) {
    try {
      setUpdating(userId);
      const { error } = await supabase
        .from("profiles")
        .update({ role: newRole })
        .eq("id", userId);
      if (error) throw error;
      toast.success(`✅ Role updated to ${newRole}`);
      setUsers((prev) =>
        prev.map((u) => (u.id === userId ? { ...u, role: newRole } : u))
      );
    } catch (err) {
      console.error(err);
      toast.error("Failed to update role.");
    } finally {
      setUpdating(null);
    }
  }

  if (loading)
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
              Manage Users
            </h1>
            <p className="text-gray-400 mt-1">
              View and update user roles & status
            </p>
          </div>
          <Shield className="text-indigo-400" size={40} />
        </div>

        {/* Table */}
        <div className="bg-white/10 backdrop-blur-xl border border-white/10 rounded-2xl overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-white/20 text-gray-400 text-sm">
                <th className="p-3">Name</th>
                <th className="p-3">Email</th>
                <th className="p-3">Phone</th>
                <th className="p-3">Role</th>
                <th className="p-3">Rating</th>
                <th className="p-3">Verified</th>
                <th className="p-3">Joined</th>
                <th className="p-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody>
              {users.length === 0 ? (
                <tr>
                  <td
                    colSpan="8"
                    className="text-center text-gray-400 py-6 text-sm"
                  >
                    No users found.
                  </td>
                </tr>
              ) : (
                users.map((u) => (
                  <tr
                    key={u.id}
                    className="border-b border-white/10 hover:bg-white/5 transition"
                  >
                    <td className="p-3">{u.full_name || "—"}</td>
                    <td className="p-3 text-gray-300">{u.email}</td>
                    <td className="p-3 text-gray-400">{u.phone || "—"}</td>
                    <td className="p-3">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-medium ${
                          u.role === "admin"
                            ? "bg-purple-500/20 text-purple-300"
                            : u.role === "provider"
                            ? "bg-indigo-500/20 text-indigo-300"
                            : "bg-green-500/20 text-green-300"
                        }`}
                      >
                        {u.role}
                      </span>
                    </td>
                    <td className="p-3 text-gray-400 text-sm">
                      ⭐ {u.rating_avg?.toFixed(1) || "0.0"}
                    </td>
                    <td className="p-3">
                      {u.verified ? (
                        <span className="text-green-400 text-sm">Yes</span>
                      ) : (
                        <span className="text-gray-400 text-sm">No</span>
                      )}
                    </td>
                    <td className="p-3 text-gray-400 text-sm">
                      {new Date(u.created_at).toLocaleDateString()}
                    </td>
                    <td className="p-3 text-right">
                      <RoleMenu
                        user={u}
                        updating={updating}
                        updateRole={updateRole}
                      />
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

/* 🔹 قائمة صغيرة لتغيير الدور */
function RoleMenu({ user, updating, updateRole }) {
  const [open, setOpen] = useState(false);
  const roles = ["customer", "provider", "admin"];

  return (
    <div className="relative inline-block text-left">
      <button
        onClick={() => setOpen(!open)}
        disabled={updating === user.id}
        className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 rounded-lg text-sm font-semibold flex items-center gap-2 disabled:opacity-50"
      >
        <Edit3 size={14} /> {updating === user.id ? "Updating..." : "Change"}
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-32 bg-slate-800 border border-white/10 rounded-lg shadow-lg z-50">
          {roles.map((r) => (
            <div
              key={r}
              onClick={() => {
                updateRole(user.id, r);
                setOpen(false);
              }}
              className={`px-3 py-2 text-sm cursor-pointer hover:bg-indigo-600/40 ${
                r === user.role ? "text-indigo-300 font-semibold" : "text-gray-300"
              }`}
            >
              {r}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
