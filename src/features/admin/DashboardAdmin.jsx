import { useEffect, useState } from "react";
import { supabase } from "../../lib/supabaseClient";
import { useAuth } from "../../context/AuthContext";
import { useNavigate } from "react-router-dom";
import { toast } from "react-hot-toast";
import {
  Users,
  Briefcase,
  ClipboardList,
  Star,
  Eye,
  Wrench,
} from "lucide-react";

export default function DashboardAdmin() {
  const { user, profile, loading } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    totalUsers: 0,
    providers: 0,
    customers: 0,
    orders: 0,
    services: 0,
    reviews: 0,
    views: 0,
  });
  const [loadingData, setLoadingData] = useState(true);

  useEffect(() => {
    if (!loading && !user) navigate("/login");
  }, [loading, user, navigate]);

  // 🚫 السماح فقط للمشرفين
  useEffect(() => {
    if (profile && profile.role !== "admin") navigate("/");
  }, [profile, navigate]);

  useEffect(() => {
    if (!user) return;
    (async () => {
      try {
        // المستخدمين
        const { count: totalUsers } = await supabase
          .from("profiles")
          .select("*", { count: "exact", head: true });
        const { count: providers } = await supabase
          .from("profiles")
          .select("*", { count: "exact", head: true })
          .eq("role", "provider");
        const { count: customers } = await supabase
          .from("profiles")
          .select("*", { count: "exact", head: true })
          .eq("role", "customer");

        // الطلبات
        const { count: orders } = await supabase
          .from("orders")
          .select("*", { count: "exact", head: true });

        // الخدمات
        const { count: services } = await supabase
          .from("services")
          .select("*", { count: "exact", head: true });

        // المراجعات
        const { count: reviews } = await supabase
          .from("reviews")
          .select("*", { count: "exact", head: true });

        // المشاهدات
        const { count: views } = await supabase
          .from("provider_views")
          .select("*", { count: "exact", head: true });

        setStats({
          totalUsers: totalUsers || 0,
          providers: providers || 0,
          customers: customers || 0,
          orders: orders || 0,
          services: services || 0,
          reviews: reviews || 0,
          views: views || 0,
        });
      } catch (err) {
        console.error(err);
        toast.error("Error loading admin dashboard.");
      } finally {
        setLoadingData(false);
      }
    })();
  }, [user]);

  if (loadingData || loading) {
    return (
      <div className="min-h-screen grid place-items-center bg-slate-950 text-white">
        <div className="animate-pulse text-gray-300">Loading Dashboard…</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-indigo-950 to-slate-900 text-white px-4 py-10">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-10">
          <h1 className="text-4xl font-extrabold bg-gradient-to-r from-indigo-400 to-purple-400 text-transparent bg-clip-text">
            Admin Dashboard
          </h1>
          <p className="text-gray-300 mt-2">
            Welcome, {profile?.full_name || "Administrator"} 👋
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-4">
          <StatCard
            icon={<Users className="text-indigo-400" />}
            value={stats.totalUsers}
            label="Users"
          />
          <StatCard
            icon={<Wrench className="text-yellow-400" />}
            value={stats.providers}
            label="Providers"
          />
          <StatCard
            icon={<Users className="text-green-400" />}
            value={stats.customers}
            label="Customers"
          />
          <StatCard
            icon={<ClipboardList className="text-blue-400" />}
            value={stats.orders}
            label="Orders"
          />
          <StatCard
            icon={<Briefcase className="text-purple-400" />}
            value={stats.services}
            label="Services"
          />
          <StatCard
            icon={<Star className="text-yellow-300" />}
            value={stats.reviews}
            label="Reviews"
          />
          <StatCard
            icon={<Eye className="text-pink-400" />}
            value={stats.views}
            label="Profile Views"
          />
        </div>

        {/* Table Example (Preview) */}
        <div className="mt-12 bg-white/10 backdrop-blur-xl border border-white/10 rounded-2xl p-6">
          <h2 className="text-2xl font-bold mb-4 text-indigo-300">
            Latest Users
          </h2>
          <LatestUsers />
        </div>
      </div>
    </div>
  );
}

/* ────────────────────────────────
 * 🔹 مكون صغير لبطاقات الإحصاءات
 * ──────────────────────────────── */
function StatCard({ icon, value, label }) {
  return (
    <div className="p-5 bg-white/10 backdrop-blur-xl rounded-xl border border-white/10 flex flex-col items-center">
      {icon}
      <p className="text-2xl font-bold mt-2">{value}</p>
      <p className="text-sm text-gray-400">{label}</p>
    </div>
  );
}

/* ────────────────────────────────
 * 🔹 مكون صغير لعرض المستخدمين الجدد
 * ──────────────────────────────── */
function LatestUsers() {
  const [users, setUsers] = useState([]);

  useEffect(() => {
    (async () => {
      const { data, error } = await supabase
        .from("profiles")
        .select("id, full_name, role, email, created_at")
        .order("created_at", { ascending: false })
        .limit(5);
      if (!error) setUsers(data || []);
    })();
  }, []);

  if (users.length === 0)
    return <p className="text-gray-400 text-center">No users yet.</p>;

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="border-b border-white/20 text-gray-400 text-sm">
            <th className="p-3">Name</th>
            <th className="p-3">Email</th>
            <th className="p-3">Role</th>
            <th className="p-3">Joined</th>
          </tr>
        </thead>
        <tbody>
          {users.map((u) => (
            <tr
              key={u.id}
              className="border-b border-white/10 hover:bg-white/5 transition"
            >
              <td className="p-3">{u.full_name || "—"}</td>
              <td className="p-3 text-gray-300">{u.email}</td>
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
                {new Date(u.created_at).toLocaleDateString()}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
