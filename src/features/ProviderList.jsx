import { useEffect, useState } from "react";
import { supabase } from "../lib/supabaseClient";
import { Link } from "react-router-dom";

export default function ProviderList() {
  const [providers, setProviders] = useState([]);

  useEffect(() => {
    async function fetchProviders() {
      const { data, error } = await supabase
        .from("profiles")
        .select("id, full_name, city_id, rating_avg, rating_count, avatar_url")
        .eq("role", "provider");
      if (!error) setProviders(data);
    }
    fetchProviders();
  }, []);

  return (
    <div className="max-w-5xl mx-auto py-12 px-4">
      <h2 className="text-3xl font-bold text-center mb-8 text-indigo-700">Service Providers</h2>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
        {providers.map((p) => (
          <Link key={p.id} to={`/provider/${p.id}`}>
            <div className="bg-white p-5 rounded-xl shadow hover:shadow-lg transition">
              <img
                src={p.avatar_url || "https://placehold.co/300x200?text=No+Image"}
                className="w-full h-40 object-cover rounded-md mb-3"
              />
              <h3 className="font-semibold text-lg text-indigo-700">{p.full_name}</h3>
              <p className="text-sm text-gray-600">
                ⭐ {p.rating_avg ?? 0} ({p.rating_count ?? 0} reviews)
              </p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
