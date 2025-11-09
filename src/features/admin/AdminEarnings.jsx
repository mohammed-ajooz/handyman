import { useEffect, useState } from "react";
import { supabase } from "../../lib/supabaseClient";
import { useAuth } from "../../context/AuthContext";
import { useNavigate } from "react-router-dom";
import { toast } from "react-hot-toast";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";
import { DollarSign, CreditCard, ArrowDown, ArrowUp, Loader2 } from "lucide-react";

export default function AdminEarnings() {
  const { user, profile, loading } = useAuth();
  const navigate = useNavigate();
  const [loadingData, setLoadingData] = useState(true);
  const [earnings, setEarnings] = useState({
    totalPayments: 0,
    totalPayouts: 0,
    netBalance: 0,
    transactions: 0,
    monthlyData: [],
  });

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
        // 💰 إجمالي المدفوعات
        const { data: payments } = await supabase
          .from("payments")
          .select("amount_total, created_at, status")
          .eq("status", "paid");

        // 💸 إجمالي المبالغ المحوّلة
        const { data: payouts } = await supabase
          .from("payouts")
          .select("amount, created_at, status")
          .eq("status", "completed");

        const totalPayments =
          payments?.reduce((sum, p) => sum + (parseFloat(p.amount_total) || 0), 0) || 0;
        const totalPayouts =
          payouts?.reduce((sum, p) => sum + (parseFloat(p.amount) || 0), 0) || 0;
        const netBalance = totalPayments - totalPayouts;
        const transactions = (payments?.length || 0) + (payouts?.length || 0);

        // 📅 تجميع حسب الشهر
        const monthlyMap = {};
        payments?.forEach((p) => {
          const month = new Date(p.created_at).toLocaleString("en", {
            month: "short",
            year: "2-digit",
          });
          monthlyMap[month] = (monthlyMap[month] || 0) + parseFloat(p.amount_total || 0);
        });
        const monthlyData = Object.entries(monthlyMap).map(([month, total]) => ({
          month,
          total,
        }));

        setEarnings({
          totalPayments,
          totalPayouts,
          netBalance,
          transactions,
          monthlyData,
        });
      } catch (err) {
        console.error(err);
        toast.error("Error loading earnings data.");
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

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-indigo-950 to-slate-900 text-white px-4 py-10">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-10">
          <div>
            <h1 className="text-4xl font-extrabold bg-gradient-to-r from-indigo-400 to-purple-400 text-transparent bg-clip-text">
              Earnings & Payments
            </h1>
            <p className="text-gray-400 mt-1">
              Overview of total payments and provider payouts
            </p>
          </div>
          <DollarSign className="text-indigo-400" size={40} />
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10">
          <StatCard
            icon={<CreditCard className="text-green-400" />}
            value={`$${earnings.totalPayments.toFixed(2)}`}
            label="Total Payments"
          />
          <StatCard
            icon={<ArrowUp className="text-blue-400" />}
            value={`$${earnings.totalPayouts.toFixed(2)}`}
            label="Total Payouts"
          />
          <StatCard
            icon={<ArrowDown className="text-yellow-400" />}
            value={`$${earnings.netBalance.toFixed(2)}`}
            label="Net Balance"
          />
          <StatCard
            icon={<Loader2 className="text-purple-400" />}
            value={earnings.transactions}
            label="Transactions"
          />
        </div>

        {/* Line Chart */}
        <div className="bg-white/10 backdrop-blur-xl border border-white/10 rounded-2xl p-6">
          <h2 className="text-xl font-semibold mb-4 text-indigo-300">
            Monthly Earnings
          </h2>
          {earnings.monthlyData.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={earnings.monthlyData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                <XAxis dataKey="month" stroke="#9ca3af" />
                <YAxis />
                <Tooltip
                  contentStyle={{ backgroundColor: "#1f2937", border: "none" }}
                  formatter={(value) => [`$${value.toFixed(2)}`, "Revenue"]}
                />
                <Line
                  type="monotone"
                  dataKey="total"
                  stroke="#6366f1"
                  strokeWidth={3}
                  dot={{ fill: "#a78bfa" }}
                />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-gray-400 text-sm text-center mt-10">
              No payment data available.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

/* 🔹 بطاقة الإحصائيات */
function StatCard({ icon, value, label }) {
  return (
    <div className="p-5 bg-white/10 backdrop-blur-xl rounded-xl border border-white/10 flex flex-col items-center">
      {icon}
      <p className="text-2xl font-bold mt-2">{value}</p>
      <p className="text-sm text-gray-400">{label}</p>
    </div>
  );
}
