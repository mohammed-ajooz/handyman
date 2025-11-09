import { useEffect, useState } from "react";
import { supabase } from "../../lib/supabaseClient";
import { useAuth } from "../../context/AuthContext";
import { useNavigate } from "react-router-dom";
import { toast } from "react-hot-toast";
import {
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import {
  TrendingUp,
  BarChart2,
  Star,
  Eye,
  ClipboardList,
  Users,
  Loader2,
} from "lucide-react";

export default function AdminReports() {
  const { user, profile, loading } = useAuth();
  const navigate = useNavigate();

  const [data, setData] = useState({
    totalOrders: 0,
    totalUsers: 0,
    avgRating: 0,
    totalViews: 0,
    ordersByStatus: [],
    topProviders: [],
  });
  const [loadingData, setLoadingData] = useState(true);

  // 🔐 حماية الصفحة
  useEffect(() => {
    if (!loading && !user) navigate("/login");
  }, [loading, user, navigate]);

  useEffect(() => {
    if (profile && profile.role !== "admin") navigate("/");
  }, [profile, navigate]);

  // 📊 تحميل البيانات
  useEffect(() => {
    (async () => {
      try {
        // 🔸 عدد المستخدمين
        const { count: totalUsers } = await supabase
          .from("profiles")
          .select("*", { count: "exact", head: true });

        // 🔸 عدد الطلبات
        const { count: totalOrders } = await supabase
          .from("orders")
          .select("*", { count: "exact", head: true });

        // 🔸 متوسط التقييم العام
        const { data: ratings } = await supabase
          .from("profiles")
          .select("rating_avg")
          .neq("rating_avg", 0);
        const avgRating =
          ratings?.length > 0
            ? ratings.reduce((sum, r) => sum + parseFloat(r.rating_avg || 0), 0) /
              ratings.length
            : 0;

        // 🔸 عدد المشاهدات
        const { count: totalViews } = await supabase
          .from("provider_views")
          .select("*", { count: "exact", head: true });

        // 🔸 الطلبات حسب الحالة
        const { data: statusData } = await supabase
          .from("orders")
          .select("status");
        const statusMap = statusData.reduce((acc, o) => {
          acc[o.status] = (acc[o.status] || 0) + 1;
          return acc;
        }, {});
        const ordersByStatus = Object.entries(statusMap).map(([key, value]) => ({
          status: key,
          count: value,
        }));

        // 🔸 أفضل الحرفيين
        const { data: topProviders } = await supabase
          .from("profiles")
          .select("full_name, rating_avg, rating_count")
          .eq("role", "provider")
          .order("rating_avg", { ascending: false })
          .limit(5);

        setData({
          totalUsers: totalUsers || 0,
          totalOrders: totalOrders || 0,
          avgRating: avgRating || 0,
          totalViews: totalViews || 0,
          ordersByStatus,
          topProviders: topProviders || [],
        });
      } catch (err) {
        console.error(err);
        toast.error("Error loading reports data.");
      } finally {
        setLoadingData(false);
      }
    })();
  }, []);

  if (loadingData)
    return (
      <div className="min-h-screen grid place-items-center bg-slate-950 text-white">
        <Loader2 className="animate-spin" size={32} />
      </div>
    );

  const COLORS = ["#60a5fa", "#a78bfa", "#34d399", "#fbbf24", "#f87171"];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-indigo-950 to-slate-900 text-white px-4 py-10">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-10">
          <div>
            <h1 className="text-4xl font-extrabold bg-gradient-to-r from-indigo-400 to-purple-400 text-transparent bg-clip-text">
              Analytics & Reports
            </h1>
            <p className="text-gray-400 mt-1">
              System-wide insights and performance overview
            </p>
          </div>
          <TrendingUp className="text-indigo-400" size={40} />
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10">
          <StatCard
            icon={<ClipboardList className="text-blue-400" />}
            value={data.totalOrders}
            label="Total Orders"
          />
          <StatCard
            icon={<Users className="text-green-400" />}
            value={data.totalUsers}
            label="Total Users"
          />
          <StatCard
            icon={<Star className="text-yellow-400" />}
            value={data.avgRating.toFixed(1)}
            label="Avg. Rating"
          />
          <StatCard
            icon={<Eye className="text-pink-400" />}
            value={data.totalViews}
            label="Profile Views"
          />
        </div>

        {/* Charts Section */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
          {/* Orders by Status */}
          <div className="bg-white/10 backdrop-blur-xl border border-white/10 rounded-2xl p-6">
            <h2 className="text-xl font-semibold mb-4 text-indigo-300">
              Orders by Status
            </h2>
            {data.ordersByStatus.length > 0 ? (
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={data.ordersByStatus}>
                  <XAxis dataKey="status" stroke="#9ca3af" />
                  <YAxis />
                  <Tooltip
                    contentStyle={{ backgroundColor: "#1f2937", border: "none" }}
                  />
                  <Bar dataKey="count" fill="#6366f1" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <p className="text-gray-400 text-sm text-center mt-10">
                No order data available.
              </p>
            )}
          </div>

          {/* Top Providers */}
          <div className="bg-white/10 backdrop-blur-xl border border-white/10 rounded-2xl p-6">
            <h2 className="text-xl font-semibold mb-4 text-indigo-300">
              Top Providers by Rating
            </h2>
            {data.topProviders.length > 0 ? (
              <ResponsiveContainer width="100%" height={250}>
                <PieChart>
                  <Pie
                    data={data.topProviders.map((p) => ({
                      name: p.full_name,
                      value: p.rating_avg,
                    }))}
                    cx="50%"
                    cy="50%"
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                    label
                  >
                    {data.topProviders.map((entry, index) => (
                      <Cell key={index} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{ backgroundColor: "#1f2937", border: "none" }}
                  />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <p className="text-gray-400 text-sm text-center mt-10">
                No provider rating data.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ───────────────────────────────
 * 🔹 مكون البطاقات الإحصائية
 * ─────────────────────────────── */
function StatCard({ icon, value, label }) {
  return (
    <div className="p-5 bg-white/10 backdrop-blur-xl rounded-xl border border-white/10 flex flex-col items-center">
      {icon}
      <p className="text-2xl font-bold mt-2">{value}</p>
      <p className="text-sm text-gray-400">{label}</p>
    </div>
  );
}
