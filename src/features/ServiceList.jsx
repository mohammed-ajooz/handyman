import { useEffect, useState } from "react";
import { supabase } from "../lib/supabaseClient";
import { useSearchParams, Link } from "react-router-dom";

export default function ServiceList() {
  const [services, setServices] = useState([]);
  const [category, setCategory] = useState(null);
  const [params] = useSearchParams();
  const categoryId = params.get("category");

  useEffect(() => {
    async function fetchServices() {
      let query = supabase.from("services").select("*");
      if (categoryId) query = query.eq("category_id", categoryId);
      const { data, error } = await query;
      if (!error) setServices(data);
    }
    fetchServices();
  }, [categoryId]);

  useEffect(() => {
    async function fetchCategory() {
      if (!categoryId) return;
      const { data } = await supabase.from("categories").select("*").eq("id", categoryId).single();
      setCategory(data);
    }
    fetchCategory();
  }, [categoryId]);

  return (
    <div className="max-w-5xl mx-auto py-12 px-4">
      <h2 className="text-3xl font-bold text-center mb-8 text-indigo-700">
        {category ? category.name : "All Services"}
      </h2>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
        {services.map((srv) => (
          <div key={srv.id} className="bg-white p-5 shadow rounded-xl hover:shadow-lg transition">
            <h3 className="font-semibold text-lg text-indigo-600">{srv.name}</h3>
            <p className="text-gray-600 text-sm mb-2">{srv.description}</p>
            <p className="text-sm text-gray-700 font-bold mb-3">
              From {srv.base_price ?? 0} USD
            </p>
            <Link to="/login" className="text-indigo-500 text-sm hover:underline">
              Book Now →
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
}
