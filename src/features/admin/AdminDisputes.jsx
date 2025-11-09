import { useEffect, useState } from "react";
import { supabase } from "../../lib/supabaseClient";
import { useAuth } from "../../context/AuthContext";
import { useNavigate } from "react-router-dom";
import { toast } from "react-hot-toast";
import {
  FileWarning,
  CheckCircle,
  XCircle,
  Loader2,
  Eye,
  ExternalLink,
} from "lucide-react";

export default function AdminDisputes() {
  const { user, profile, loading } = useAuth();
  const navigate = useNavigate();

  const [disputes, setDisputes] = useState([]);
  const [loadingData, setLoadingData] = useState(true);
  const [updating, setUpdating] = useState(null);

  // 🔐 حماية الصفحة
  useEffect(() => {
    if (!loading && !user) navigate("/login");
  }, [loading, user, navigate]);

  useEffect(() => {
    if (profile && profile.role !== "admin") navigate("/");
  }, [profile, navigate]);

  // 📦 تحميل الشكاوى
  useEffect(() => {
    loadDisputes();
  }, []);

  async function loadDisputes() {
    try {
      const { data, error } = await supabase
        .from("disputes")
        .select(
          `
          id, reason, status, created_at, evidence_urls,
          orders (id, title, customer_id, provider_id),
          opened_by:opened_by (full_name, email)
        `
        )
        .order("created_at", { ascending: false });

      if (error) throw error;
      setDisputes(data || []);
    } catch (err) {
      console.error(err);
      toast.error("Error loading disputes.");
    } finally {
      setLoadingData(false);
    }
  }

  // ✅ تحديث الحالة
  async function updateStatus(id, newStatus) {
    if (!confirm(`Are you sure you want to mark this as '${newStatus}'?`)) return;
    try {
      setUpdating(id);
      const { error } = await supabase
        .from("disputes")
        .update({ status: newStatus })
        .eq("id", id);
      if (error) throw error;
      toast.success(`Dispute marked as ${newStatus}`);
      loadDisputes();
    } catch (err) {
      console.error(err);
      toast.error("Error updating dispute status.");
    } finally {
      setUpdating(null);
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
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-10">
          <div>
            <h1 className="text-4xl font-extrabold bg-gradient-to-r from-indigo-400 to-purple-400 text-transparent bg-clip-text">
              Disputes & Reports
            </h1>
            <p className="text-gray-400 mt-1">
              Manage customer disputes and evidence review
            </p>
          </div>
          <FileWarning className="text-indigo-400" size={40} />
        </div>

        {/* Table */}
        <div className="bg-white/10 backdrop-blur-xl border border-white/10 rounded-2xl overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-white/20 text-gray-400 text-sm">
                <th className="p-3">Order</th>
                <th className="p-3">Opened By</th>
                <th className="p-3">Reason</th>
                <th className="p-3">Evidence</th>
                <th className="p-3">Status</th>
                <th className="p-3">Date</th>
                <th className="p-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {disputes.length === 0 ? (
                <tr>
                  <td
                    colSpan="7"
                    className="text-center text-gray-400 py-6 text-sm"
                  >
                    No disputes found.
                  </td>
                </tr>
              ) : (
                disputes.map((d) => (
                  <tr
                    key={d.id}
                    className="border-b border-white/10 hover:bg-white/5 transition"
                  >
                    <td className="p-3">
                      <span className="font-semibold text-indigo-300">
                        #{d.orders?.id || "N/A"}
                      </span>
                      <div className="text-sm text-gray-400">
                        {d.orders?.title || "—"}
                      </div>
                    </td>
                    <td className="p-3">
                      <div className="text-indigo-300 font-medium">
                        {d.opened_by?.full_name || "Unknown"}
                      </div>
                      <div className="text-gray-400 text-sm">
                        {d.opened_by?.email || ""}
                      </div>
                    </td>
                    <td className="p-3 text-gray-300">{d.reason}</td>
                    <td className="p-3">
                      {d.evidence_urls?.length ? (
                        <div className="flex gap-2 flex-wrap">
                          {d.evidence_urls.map((url, i) => (
                            <a
                              key={i}
                              href={url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-indigo-400 text-sm flex items-center gap-1 hover:text-indigo-300"
                            >
                              <ExternalLink size={14} /> Evidence {i + 1}
                            </a>
                          ))}
                        </div>
                      ) : (
                        <span className="text-gray-400 text-sm">No files</span>
                      )}
                    </td>
                    <td className="p-3">
                      <StatusBadge status={d.status} />
                    </td>
                    <td className="p-3 text-gray-400 text-sm">
                      {new Date(d.created_at).toLocaleString()}
                    </td>
                    <td className="p-3 text-right flex justify-end gap-2">
                      <button
                        onClick={() => updateStatus(d.id, "resolved")}
                        disabled={updating === d.id}
                        className="p-1.5 rounded bg-green-600 hover:bg-green-700 disabled:opacity-50"
                        title="Mark Resolved"
                      >
                        <CheckCircle size={16} />
                      </button>
                      <button
                        onClick={() => updateStatus(d.id, "rejected")}
                        disabled={updating === d.id}
                        className="p-1.5 rounded bg-red-600 hover:bg-red-700 disabled:opacity-50"
                        title="Reject"
                      >
                        <XCircle size={16} />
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

/* 🔹 شارة الحالة */
function StatusBadge({ status }) {
  let color = "bg-gray-500";
  if (status === "opened") color = "bg-yellow-500";
  if (status === "resolved") color = "bg-green-500";
  if (status === "rejected") color = "bg-red-500";
  return (
    <span
      className={`px-3 py-1 rounded-full text-xs font-semibold ${color} bg-opacity-80`}
    >
      {status.toUpperCase()}
    </span>
  );
}
