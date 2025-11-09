import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import { useEffect } from "react";

import { supabase } from "../lib/supabaseClient";


export default function Dashboard() {
  const { user, profile, isLoggedIn } = useAuth();
  const navigate = useNavigate();


  
  useEffect(() => {
    
    const checkAuth = async () => {
    const { data, error } = await supabase.auth.getSession();
    if (error || !data.session) {
      // في حال عدم وجود جلسة صالحة
      await supabase.auth.signOut();
      localStorage.clear();
      window.location.reload(); // إعادة تحميل لتحديث الحالة
    }
  };

  checkAuth();

    if (!isLoggedIn) navigate("/login");
  }, [isLoggedIn, navigate]);

  if (!isLoggedIn || !profile) return null;

  return (
    <div className="max-w-4xl mx-auto py-16 px-4">
      <div className="bg-white rounded-xl shadow p-6 text-gray-800">
        <div className="flex items-center gap-6">
          <img
            src={profile.avatar_url || "https://placehold.co/100x100?text=User"}
            alt="avatar"
            className="w-24 h-24 rounded-full object-cover border border-indigo-200"
          />
          <div>
            <h2 className="text-3xl font-bold text-indigo-700">
              Welcome, {profile.full_name || "User"}
            </h2>
            <p className="text-gray-500 mt-1">Role: {profile.role}</p>
            <p className="text-gray-500 mt-1">
              Email: {user?.email || "unknown"}
            </p>
          </div>
        </div>

        <div className="mt-8 border-t pt-6">
          <h3 className="text-xl font-semibold text-indigo-600 mb-3">
            Dashboard Overview
          </h3>
          <ul className="list-disc pl-6 text-gray-600">
            <li>View your profile information</li>
            <li>Check your service requests (coming soon)</li>
            <li>Track your performance and reviews</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
