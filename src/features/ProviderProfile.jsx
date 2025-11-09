import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { supabase } from "../lib/supabaseClient";

export default function ProviderProfile() {
  const { id } = useParams();
  const [provider, setProvider] = useState(null);

  useEffect(() => {
    async function fetchProfile() {
      const { data } = await supabase
        .from("provider_public_view")
        .select("*")
        .eq("id", id)
        .single();
      setProvider(data);

      // تسجيل مشاهدة جديدة
      await supabase.rpc("record_provider_view", { provider: id, viewer: null, ip: "guest" });
    }
    fetchProfile();
  }, [id]);

  if (!provider) return <p>Loading...</p>;

  return (
    <div className="max-w-3xl mx-auto py-12 px-4">
      <img
        src={provider.avatar_url || "https://placehold.co/300x200"}
        className="w-full h-56 object-cover rounded-lg mb-6"
      />
      <h2 className="text-3xl font-bold text-indigo-700">{provider.full_name}</h2>
      <p className="text-gray-600 my-3">{provider.bio || "No bio available"}</p>
      <p className="text-sm text-gray-500">⭐ {provider.rating_avg} ({provider.rating_count} reviews)</p>
    </div>
  );
}
