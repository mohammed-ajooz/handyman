import { useEffect, useState } from "react";
import { supabase } from "../../lib/supabaseClient";
import { useAuth } from "../../context/AuthContext";
import { Pencil, ToggleLeft, ToggleRight, Loader2, Plus, X } from "lucide-react";
import { toast } from "react-hot-toast";

export default function MyServices() {
  const { user, profile } = useAuth();
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null);
  const [price, setPrice] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [categories, setCategories] = useState([]);
  const [allServices, setAllServices] = useState([]);
  const [newService, setNewService] = useState({
    category_id: "",
    service_id: "",
    price: "",
    description: "",
  });

  useEffect(() => {
    if (user) {
      loadServices();
      loadBaseData();
    }
  }, [user]);

  // 🧾 تحميل خدمات المستخدم
  async function loadServices() {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from("provider_services")
        .select(`
          id,
          custom_price,
          active,
          description,
          services(id, name, base_price, estimated_minutes, category_id)
        `)
        .eq("provider_id", user.id)
        .order("created_at", { ascending: false });

      if (error) throw error;
      setServices(data || []);
    } catch (err) {
      console.error(err);
      toast.error("Failed to load your services");
    } finally {
      setLoading(false);
    }
  }

  // 🧱 تحميل التصنيفات والخدمات
  async function loadBaseData() {
    const [{ data: cats }, { data: servs }] = await Promise.all([
      supabase.from("categories").select("id,name"),
      supabase.from("services").select("id,name,category_id,base_price"),
    ]);
    setCategories(cats || []);
    setAllServices(servs || []);
  }

  // 💲 تعديل السعر
  async function updatePrice(id) {
    try {
      const { error } = await supabase
        .from("provider_services")
        .update({ custom_price: price })
        .eq("id", id);
      if (error) throw error;
      toast.success("Price updated");
      setEditing(null);
      loadServices();
    } catch (err) {
      console.error(err);
      toast.error("Update failed");
    }
  }

  // 🔄 تفعيل / إلغاء الخدمة
  async function toggleActive(id, current) {
    try {
      const { error } = await supabase
        .from("provider_services")
        .update({ active: !current })
        .eq("id", id);
      if (error) throw error;
      loadServices();
      toast.success(!current ? "Service activated" : "Service deactivated");
    } catch (err) {
      toast.error("Action failed");
    }
  }

  // ➕ إضافة خدمة جديدة
 // ➕ إضافة خدمة جديدة
async function addNewService(e) {
  e.preventDefault();
  try {
    if (!newService.service_id || !newService.price) {
      toast.error("Please fill all required fields");
      return;
    }

    // 🔎 تحقق إن كانت الخدمة موجودة مسبقًا
    const { data: existing } = await supabase
      .from("provider_services")
      .select("id")
      .eq("provider_id", user.id)
      .eq("service_id", newService.service_id)
      .maybeSingle();

    if (existing) {
      toast.error("You already added this service before!");
      return;
    }

    // 🧾 إدخال الخدمة الجديدة
    const { error } = await supabase.from("provider_services").insert([
      {
        provider_id: user.id,
        service_id: newService.service_id,
        custom_price: newService.price,
        description: newService.description,
        active: true,
      },
    ]);

    if (error) throw error;

    toast.success("Service added successfully!");
    setShowModal(false);
    setNewService({ category_id: "", service_id: "", price: "", description: "" });
    loadServices();
  } catch (err) {
    console.error(err);
    toast.error("Failed to add service");
  }
}


  if (loading)
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950 text-white">
        <Loader2 className="animate-spin mr-2" /> Loading services...
      </div>
    );

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-950 via-indigo-950 to-slate-900 text-white py-12 px-6">
      <div className="max-w-5xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold text-indigo-300">My Services</h1>
          <button
            onClick={() => setShowModal(true)}
            className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 px-4 py-2 rounded-lg font-semibold transition"
          >
            <Plus size={18} /> Add New Service
          </button>
        </div>

        {services.length === 0 ? (
          <p className="text-gray-400 text-center">
            You haven’t added any services yet.
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {services.map((srv) => (
              <div
                key={srv.id}
                className="bg-white/10 border border-white/10 rounded-xl p-6 flex flex-col justify-between"
              >
                <div>
                  <h3 className="text-lg font-semibold text-indigo-300 mb-1">
                    {srv.services?.name}
                  </h3>
                  <p className="text-gray-400 text-sm mb-2">
                    {srv.description || "No description"}
                  </p>
                  <p className="text-xs text-gray-400">
                    Time:{" "}
                    <span className="text-indigo-400">
                      {srv.services?.estimated_minutes || 0} min
                    </span>
                  </p>
                </div>

                <div className="mt-3 border-t border-white/10 pt-3">
                  {editing === srv.id ? (
                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        value={price}
                        onChange={(e) => setPrice(e.target.value)}
                        className="w-24 px-2 py-1 rounded bg-white/10 border border-white/20 text-white text-sm outline-none"
                        placeholder="Price"
                      />
                      <button
                        onClick={() => updatePrice(srv.id)}
                        className="bg-indigo-600 hover:bg-indigo-700 text-sm px-3 py-1 rounded font-semibold"
                      >
                        Save
                      </button>
                      <button
                        onClick={() => setEditing(null)}
                        className="text-gray-400 text-sm"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <div className="flex items-center justify-between">
                      <span className="text-indigo-300 font-semibold">
                        ${srv.custom_price || srv.services?.base_price || "0.00"}
                      </span>
                      <div className="flex items-center gap-3">
                        <button
                          onClick={() => {
                            setEditing(srv.id);
                            setPrice(srv.custom_price || "");
                          }}
                          className="text-gray-400 hover:text-indigo-400 transition"
                          title="Edit price"
                        >
                          <Pencil size={18} />
                        </button>

                        <button
                          onClick={() => toggleActive(srv.id, srv.active)}
                          className="text-gray-400 hover:text-indigo-400 transition"
                          title="Toggle active"
                        >
                          {srv.active ? (
                            <ToggleRight size={20} className="text-green-400" />
                          ) : (
                            <ToggleLeft size={20} className="text-gray-500" />
                          )}
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 🪟 نافذة إضافة خدمة */}
      {showModal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-white/10 border border-white/20 p-6 rounded-2xl w-full max-w-md relative">
            <button
              onClick={() => setShowModal(false)}
              className="absolute top-3 right-3 text-gray-400 hover:text-white"
            >
              <X size={20} />
            </button>

            <h2 className="text-xl font-bold text-indigo-300 mb-4">
              Add New Service
            </h2>

            <form onSubmit={addNewService} className="space-y-4">
              <div>
                <label className="block text-sm text-gray-300 mb-1">
                  Category
                </label>
                <select
                  className="w-full bg-white/10 border border-white/20 rounded-lg px-3 py-2 text-white text-sm"
                  value={newService.category_id}
                  onChange={(e) =>
                    setNewService({
                      ...newService,
                      category_id: e.target.value,
                      service_id: "",
                    })
                  }
                  required
                >
                  <option value="">Select Category</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm text-gray-300 mb-1">
                  Service
                </label>
                <select
                  className="w-full bg-white/10 border border-white/20 rounded-lg px-3 py-2 text-white text-sm"
                  value={newService.service_id}
                  onChange={(e) =>
                    setNewService({ ...newService, service_id: e.target.value })
                  }
                  required
                >
                  <option value="">Select Service</option>
                  {allServices
                    .filter(
                      (s) => s.category_id === newService.category_id
                    )
                    .map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name} (${s.base_price})
                      </option>
                    ))}
                </select>
              </div>

              <div>
                <label className="block text-sm text-gray-300 mb-1">
                  Custom Price
                </label>
                <input
                  type="number"
                  value={newService.price}
                  onChange={(e) =>
                    setNewService({ ...newService, price: e.target.value })
                  }
                  className="w-full bg-white/10 border border-white/20 rounded-lg px-3 py-2 text-white text-sm outline-none"
                  placeholder="Enter price"
                  required
                />
              </div>

              <div>
                <label className="block text-sm text-gray-300 mb-1">
                  Description
                </label>
                <textarea
                  rows={2}
                  value={newService.description}
                  onChange={(e) =>
                    setNewService({ ...newService, description: e.target.value })
                  }
                  className="w-full bg-white/10 border border-white/20 rounded-lg px-3 py-2 text-white text-sm outline-none resize-none"
                  placeholder="Optional description"
                ></textarea>
              </div>

              <button
                type="submit"
                className="w-full bg-indigo-600 hover:bg-indigo-700 py-2 rounded-lg font-semibold transition"
              >
                Save Service
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
