import { useEffect, useState } from "react";
import { supabase } from "../../lib/supabaseClient";
import { useAuth } from "../../context/AuthContext";
import { useNavigate } from "react-router-dom";
import { toast } from "react-hot-toast";
import { Eye, Star, Briefcase, ClipboardList } from "lucide-react";

export default function DashboardProvider() {
  console.log("Rendering DashboardProvider");
  const { user, profile, loading } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    services: 0,
    orders: 0,
    views: 0,
    rating_avg: 0,
  });
  const [services, setServices] = useState([]);
  const [loadingData, setLoadingData] = useState(true);

  useEffect(() => {
    if (!loading && !user) navigate("/login");
  }, [loading, user, navigate]);

  useEffect(() => {
    if (profile?.step_status !== "onboarding_done") {
      console.log("Redirecting to setup-services du  to incomplete onboarding");
      navigate("/provider/setup-service");
    }
  }, [profile, navigate]);

  // 🧮 تحميل الإحصائيات والخدمات
  useEffect(() => {
    if (!user) return;
    (async () => {
      try {
        // عدد الخدمات
        const { count: serviceCount } = await supabase
          .from("provider_services")
          .select("*", { count: "exact", head: true })
          .eq("provider_id", user.id);

        // عدد الطلبات
        const { count: orderCount } = await supabase
          .from("orders")
          .select("*", { count: "exact", head: true })
          .eq("provider_id", user.id);

        // عدد المشاهدات
        const { count: viewCount } = await supabase
          .from("provider_views")
          .select("*", { count: "exact", head: true })
          .eq("provider_id", user.id);

        // تحميل الخدمات
        const { data: myServices } = await supabase
          .from("provider_services")
          .select("id, description, custom_price, service_id, services(name)")
          .eq("provider_id", user.id);

        setServices(myServices || []);

        // التقييم
        const rating_avg = profile?.rating_avg || 0;

        setStats({
          services: serviceCount || 0,
          orders: orderCount || 0,
          views: viewCount || 0,
          rating_avg,
        });
      } catch (err) {
        console.error(err);
        toast.error("Error loading dashboard data.");
      } finally {
        setLoadingData(false);
      }
    })();
  }, [user, profile]);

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
            Provider Dashboard
          </h1>
          <p className="text-gray-300 mt-2">
            Welcome back, {profile?.full_name || "Provider"} 👋
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10">
          <div className="p-5 bg-white/10 backdrop-blur-xl rounded-xl border border-white/10 flex flex-col items-center">
            <Briefcase className="text-indigo-400 mb-2" />
            <p className="text-2xl font-bold">{stats.services}</p>
            <p className="text-sm text-gray-400">Services</p>
          </div>

          <div className="p-5 bg-white/10 backdrop-blur-xl rounded-xl border border-white/10 flex flex-col items-center">
            <ClipboardList className="text-purple-400 mb-2" />
            <p className="text-2xl font-bold">{stats.orders}</p>
            <p className="text-sm text-gray-400">Orders</p>
          </div>

          <div className="p-5 bg-white/10 backdrop-blur-xl rounded-xl border border-white/10 flex flex-col items-center">
            <Eye className="text-blue-400 mb-2" />
            <p className="text-2xl font-bold">{stats.views}</p>
            <p className="text-sm text-gray-400">Profile Views</p>
          </div>

          <div className="p-5 bg-white/10 backdrop-blur-xl rounded-xl border border-white/10 flex flex-col items-center">
            <Star className="text-yellow-400 mb-2" />
            <p className="text-2xl font-bold">{stats.rating_avg.toFixed(1)}</p>
            <p className="text-sm text-gray-400">Rating</p>
          </div>
        </div>

        {/* Services List */}
        <div className="bg-white/10 backdrop-blur-xl border border-white/10 rounded-2xl p-6">
          <h2 className="text-2xl font-bold mb-4 text-indigo-300">
            Your Services
          </h2>
          {services.length === 0 ? (
            <p className="text-gray-400">You haven’t added any services yet.</p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
              {services.map((s) => (
                <div
                  key={s.id}
                  className="p-4 bg-white/5 border border-white/10 rounded-xl hover:border-indigo-400 transition"
                >
                  <p className="font-semibold text-indigo-300">
                    {s.services?.name || "Unnamed Service"}
                  </p>
                  <p className="text-sm text-gray-400 mt-1">
                    {s.description || "No description"}
                  </p>
                  <p className="text-sm text-gray-300 mt-2">
                    💵 {s.custom_price ? `$${s.custom_price}` : "N/A"}
                  </p>
                </div>
              ))}
            </div>
          )}

          <div className="text-center mt-6">
            <button
              onClick={() => navigate("/setup-services")}
              className="bg-indigo-600 hover:bg-indigo-700 px-6 py-2 rounded-lg font-semibold transition"
            >
              Edit Services
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
