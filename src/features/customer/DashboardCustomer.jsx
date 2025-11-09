import { useEffect, useState } from "react";
import { supabase } from "../../lib/supabaseClient";
import { useAuth } from "../../context/AuthContext";
import { useNavigate } from "react-router-dom";
import { toast } from "react-hot-toast";
import { ClipboardList, Clock, DollarSign, CheckCircle } from "lucide-react";

export default function DashboardCustomer() {
  console.log("Rendering DashboardCustomer");
  const { user, profile, loading } = useAuth();
  const navigate = useNavigate();

  const [orders, setOrders] = useState([]);
  const [stats, setStats] = useState({ total: 0, completed: 0, pending: 0 });
  const [loadingData, setLoadingData] = useState(true);

  // 🧭 التحقق من الجلسة
  useEffect(() => {
    if (!loading && !user) navigate("/login");
  }, [loading, user, navigate]);

  useEffect(() => {
    if (profile?.step_status !== "profile_done") {
      navigate("/provider/complete-profile");
    }
  }, [profile, navigate]);

  // 📦 تحميل الطلبات
  useEffect(() => {
    if (!user) return;

    (async () => {
      try {
        const { data, error } = await supabase
          .from("orders")
          .select(
            `
            id,
            title,
            status,
            total_price,
            created_at,
            services(name),
            provider:provider_id(full_name)
          `
          )
          .eq("customer_id", user.id)
          .order("created_at", { ascending: false });

        if (error) throw error;

        setOrders(data || []);

        // 🧮 حساب الإحصائيات
        const total = data.length;
        const completed = data.filter((o) => o.status === "completed").length;
        const pending = data.filter(
          (o) => ["pending", "in_progress", "scheduled"].includes(o.status)
        ).length;

        setStats({ total, completed, pending });
      } catch (err) {
        console.error(err);
        toast.error("Failed to load orders.");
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
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="text-center mb-10">
          <h1 className="text-4xl font-extrabold bg-gradient-to-r from-indigo-400 to-purple-400 text-transparent bg-clip-text">
            My Orders
          </h1>
          <p className="text-gray-300 mt-2">
            Welcome back, {profile?.full_name || "Customer"} 👋
          </p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-10">
          <div className="p-5 bg-white/10 backdrop-blur-xl rounded-xl border border-white/10 flex flex-col items-center">
            <ClipboardList className="text-indigo-400 mb-2" />
            <p className="text-2xl font-bold">{stats.total}</p>
            <p className="text-sm text-gray-400">Total Orders</p>
          </div>

          <div className="p-5 bg-white/10 backdrop-blur-xl rounded-xl border border-white/10 flex flex-col items-center">
            <Clock className="text-yellow-400 mb-2" />
            <p className="text-2xl font-bold">{stats.pending}</p>
            <p className="text-sm text-gray-400">In Progress</p>
          </div>

          <div className="p-5 bg-white/10 backdrop-blur-xl rounded-xl border border-white/10 flex flex-col items-center">
            <CheckCircle className="text-green-400 mb-2" />
            <p className="text-2xl font-bold">{stats.completed}</p>
            <p className="text-sm text-gray-400">Completed</p>
          </div>
        </div>

        {/* Orders List */}
        <div className="bg-white/10 backdrop-blur-xl border border-white/10 rounded-2xl p-6">
          <h2 className="text-2xl font-bold mb-4 text-indigo-300">
            Recent Orders
          </h2>

          {orders.length === 0 ? (
            <p className="text-gray-400 text-center">
              You haven't placed any orders yet.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-white/20 text-gray-400 text-sm">
                    <th className="p-3">Service</th>
                    <th className="p-3">Provider</th>
                    <th className="p-3">Status</th>
                    <th className="p-3">Price</th>
                    <th className="p-3">Date</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.map((order) => (
                    <tr
                      key={order.id}
                      className="border-b border-white/10 hover:bg-white/5 transition"
                    >
                      <td className="p-3">{order.services?.name || "-"}</td>
                      <td className="p-3">
                        {order.provider?.full_name || "Unassigned"}
                      </td>
                      <td className="p-3">
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-medium ${
                            order.status === "completed"
                              ? "bg-green-500/20 text-green-300"
                              : order.status === "cancelled"
                              ? "bg-red-500/20 text-red-300"
                              : "bg-yellow-500/20 text-yellow-300"
                          }`}
                        >
                          {order.status}
                        </span>
                      </td>
                      <td className="p-3 flex items-center gap-1">
                        <DollarSign size={14} />
                        {order.total_price
                          ? `$${order.total_price.toFixed(2)}`
                          : "-"}
                      </td>
                      <td className="p-3 text-gray-400 text-sm">
                        {new Date(order.created_at).toLocaleDateString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
