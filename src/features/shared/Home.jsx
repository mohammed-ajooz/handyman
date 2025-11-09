import { useEffect, useState } from "react";
import { supabase } from "../../lib/supabaseClient";
import { Link } from "react-router-dom";
import { Star, Wrench, Sparkles, ArrowRight } from "lucide-react";

export default function Home() {
  const [categories, setCategories] = useState([]);
  const [providers, setProviders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");

  useEffect(() => {
    (async function loadData() {
      try {
        setErr("");
        setLoading(true);

        const [{ data: cats, error: e1 }, { data: pros, error: e2 }] =
          await Promise.all([
            supabase.from("categories").select("id,name,description").limit(6),
            supabase
              .from("provider_public_view")
              .select("*")
              .order("rating_avg", { ascending: false })
              .limit(6),
          ]);

        if (e1 || e2) throw e1 || e2;
        setCategories(cats || []);
        setProviders(pros || []);
      } catch (e) {
        console.error(e);
        setErr(e?.message || "Failed to load content.");
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-950 via-indigo-950 to-slate-900 text-white">
      {/* 🌟 Hero */}
      <section className="text-center pt-28 pb-20 px-4 max-w-5xl mx-auto">
        <h1 className="text-5xl md:text-6xl font-extrabold mb-4 bg-gradient-to-r from-indigo-400 to-purple-400 text-transparent bg-clip-text leading-tight">
          HandyLink
        </h1>
        <p className="text-gray-300 text-lg max-w-2xl mx-auto mb-8">
          Connect with trusted professionals for home services — from plumbing to
          painting, anywhere, anytime.
        </p>
        <Link
          to="/services"
          className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 px-6 py-3 rounded-full font-semibold transition"
        >
          <Sparkles size={18} />
          Explore Services
        </Link>

        {/* خطأ عام إن وجد */}
        {err && (
          <div className="mt-6 text-sm text-red-300 bg-red-900/20 border border-red-800/40 rounded-lg px-4 py-2 inline-block">
            {err}
          </div>
        )}
      </section>

      {/* 🧩 Categories */}
      <section className="max-w-6xl mx-auto px-6 py-16">
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-2xl md:text-3xl font-bold text-indigo-300 flex items-center gap-2">
            <Wrench size={24} /> Popular Categories
          </h2>
          <Link
            to="/services"
            className="text-indigo-400 hover:text-indigo-300 text-sm"
          >
            View All →
          </Link>
        </div>

        {loading ? (
          <CardsSkeleton count={6} />
        ) : categories.length === 0 ? (
          <p className="text-gray-400 text-center">No categories found.</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 md:gap-8">
            {categories.map((cat) => (
              <Link
                key={cat.id}
                to={`/services?category=${cat.id}`}
                className="group bg-white/10 backdrop-blur-md border border-white/10 rounded-xl p-6 hover:shadow-lg hover:border-indigo-400 transition-all duration-300 hover:-translate-y-1 h-full"
              >
                <div className="flex justify-between items-center mb-3">
                  <h3 className="text-lg md:text-xl font-semibold text-indigo-300 truncate">
                    {cat.name}
                  </h3>
                  <ArrowRight
                    size={18}
                    className="opacity-0 group-hover:opacity-100 text-indigo-400 transition"
                  />
                </div>
                <p className="text-gray-300 text-sm line-clamp-3 break-words">
                  {cat.description || "Professional services tailored for you."}
                </p>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* 👷 Top Providers */}
      <section className="bg-white/5 backdrop-blur-lg py-16 px-6">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-2xl md:text-3xl font-bold text-indigo-300 mb-8 text-center">
            Top Rated Providers
          </h2>

          {loading ? (
            <CardsSkeleton count={6} hasImage />
          ) : providers.length === 0 ? (
            <p className="text-gray-400 text-center">No providers available yet.</p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 md:gap-8">
              {providers.map((p) => (
                <Link
                  key={p.id}
                  to={`/provider/${p.id}`}
                  className="bg-white/10 rounded-xl shadow border border-white/10 hover:border-indigo-400 transition-all hover:-translate-y-1 h-full flex flex-col"
                >
                  <div className="w-full aspect-[4/3] overflow-hidden rounded-t-xl bg-white/5">
                    <img
                      src={
                        p.avatar_url?.trim()
                          ? p.avatar_url
                          : "https://placehold.co/800x600?text=Provider"
                      }
                      alt={p.full_name || "Provider"}
                      className="w-full h-full object-cover"
                      loading="lazy"
                      onError={(e) => {
                        e.currentTarget.src =
                          "https://placehold.co/800x600?text=Provider";
                      }}
                    />
                  </div>

                  <div className="p-6 flex flex-col gap-1 flex-1">
                    <h3 className="text-lg font-semibold text-indigo-300 truncate">
                      {p.full_name || "Unnamed Provider"}
                    </h3>
                    <p className="text-sm text-gray-400 flex items-center gap-1">
                      <Star size={14} className="text-yellow-400 shrink-0" />
                      {Number(p.rating_avg || 0).toFixed(1)} (
                      {p.rating_count || 0} reviews)
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 🏠 About */}
      <section className="max-w-5xl mx-auto py-16 md:py-20 px-6 text-center">
        <h2 className="text-2xl md:text-3xl font-bold text-indigo-300 mb-4">
          Why HandyLink?
        </h2>
        <p className="text-gray-300 max-w-2xl mx-auto mb-8">
          HandyLink makes it effortless to find and book trusted professionals.
          We combine technology with real human service to make your life easier.
        </p>
        <Link
          to="/signup"
          className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 px-6 py-3 rounded-full font-semibold transition"
        >
          Get Started Now
          <ArrowRight size={18} />
        </Link>
      </section>
    </div>
  );
}

/* ============= Helpers ============= */

function CardsSkeleton({ count = 6, hasImage = false }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 md:gap-8">
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className="bg-white/10 border border-white/10 rounded-xl p-6 animate-pulse"
        >
          {hasImage && (
            <div className="w-full aspect-[4/3] bg-white/10 rounded-lg mb-4"></div>
          )}
          <div className="h-5 bg-white/10 rounded w-1/2 mb-3"></div>
          <div className="h-4 bg-white/10 rounded w-full mb-2"></div>
          <div className="h-4 bg-white/10 rounded w-2/3"></div>
        </div>
      ))}
    </div>
  );
}
