import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const { isLoggedIn, profile, signOut } = useAuth();

  const role = profile?.role;

  return (
    <nav className="fixed top-0 left-0 w-full bg-white/10 backdrop-blur-md z-50 shadow-sm">
      <div className="max-w-6xl mx-auto px-4 py-3 flex justify-between items-center">
        {/* Logo */}
        <Link to="/" className="text-2xl font-extrabold text-indigo-400">
          HandyLink
        </Link>

        {/* Menu Items */}
        <div className="hidden sm:flex space-x-5 text-gray-200 font-medium">
          <Link to="/" className="hover:text-white">
            Home
          </Link>
          <Link to="/providers" className="hover:text-white">
            Providers
          </Link>

          {/* ✅ Provider Links */}
          {role === "provider" && (
            <>
              <Link to="/provider/my-services" className="hover:text-white">
                My Services
              </Link>
              <Link
                to="/provider/complete-profile"
                className="hover:text-white"
              >
                {profile?.full_name || "Profile"}
              </Link>
            </>
          )}

          {/* ✅ Admin Links */}
          {role === "admin" && (
            <>
              <Link to="/admin/dashboard" className="hover:text-white">
                Dashboard
              </Link>
              <Link to="/admin/manage-users" className="hover:text-white">
                Users
              </Link>
              <Link to="/admin/manage-categories" className="hover:text-white">
                {" "}
                Categories
              </Link>
              <Link to="/admin/manage-services" className="hover:text-white">
                {" "}
                Services
              </Link>

              <Link to="/admin/reports" className="hover:text-white">
                Reports
              </Link>
              <Link to="/admin/notifications" className="hover:text-white">
                Notifications
              </Link> 
              <Link to="/admin/earnings" className="hover:text-white">
                Earnings
              </Link> 
              <Link to="/admin/disputes" className="hover:text-white">
                Disputes
              </Link>
            </>
          )}

          {/* ✅ Customer Links */}
          {role === "customer" && (
            <>
              <Link to="/orders" className="hover:text-white">
                My Orders
              </Link>
              <Link to="/profile" className="hover:text-white">
                {profile?.full_name || "Profile"}
              </Link>
            </>
          )}

          {/* ✅ Auth buttons */}
          {isLoggedIn ? (
            <button
              onClick={signOut}
              className="text-red-300 hover:text-red-400"
            >
              Logout
            </button>
          ) : (
            <>
              <Link to="/login" className="hover:text-white">
                Login
              </Link>
              <Link to="/signup" className="hover:text-white">
                Sign Up
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
