import { Link } from "react-router-dom";

export default function ProviderCard({ provider }) {
  return (
    <Link to={`/provider/${provider.id}`}>
      <div className="bg-white p-5 rounded-xl shadow hover:shadow-lg transition">
        <img
          src={provider.avatar_url || "https://placehold.co/300x200?text=No+Image"}
          className="w-full h-40 object-cover rounded-md mb-3"
        />
        <h3 className="font-semibold text-lg text-indigo-700">{provider.full_name}</h3>
        <p className="text-sm text-gray-600">
          ⭐ {provider.rating_avg ?? 0} ({provider.rating_count ?? 0} reviews)
        </p>
      </div>
    </Link>
  );
}
