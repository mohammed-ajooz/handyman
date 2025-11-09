import { Link } from "react-router-dom";

export default function CategoryCard({ category }) {
  return (
    <div className="bg-white rounded-xl shadow hover:shadow-lg p-5 transition">
      <h3 className="font-semibold text-lg text-indigo-600">{category.name}</h3>
      <p className="text-gray-600 text-sm mb-3">{category.description}</p>
      <Link
        to={`/services?category=${category.id}`}
        className="text-indigo-500 hover:underline text-sm"
      >
        View Services →
      </Link>
    </div>
  );
}
