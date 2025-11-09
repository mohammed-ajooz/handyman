import { BrowserRouter, Routes, Route } from "react-router-dom";
import App from "./App";
import Home from "./features/shared/Home";
import ServiceList from "./features/ServiceList";
import ProviderList from "./features/ProviderList";
import ProviderProfile from "./features/ProviderProfile";

 {/* AUTH */}
import Login from "./features/auth/Login";
import Signup from "./features/auth/Signup";
import Dashboard from "./features/Dashboard";
import NotFound from "./features/shared/NotFound";
import VerifyEmail from "./features/auth/VerifyEmail";
import  ResetPassword from "./features/auth/ResetPassword";
{/* Admin */}
import AdminDashboard from "./features/admin/DashboardAdmin";
import ManageServices from "./features/admin/ManageServices"; 
import ManageUsers from "./features/admin/ManageUsers";
import ManageCategories from "./features/admin/ManageCategories";
import AdminReports from "./features/admin/AdminReports";
import AdminNotifications from "./features/admin/AdminNotifications";
import AdminEarnings from "./features/admin/AdminEarnings";
import AdminDisputes from "./features/admin/AdminDisputes";

{/* Provider */}
import ProviderDashboard from "./features/provider/DashboardProvider";
import MyServices from "./features/provider/MyServices";
import SetupService from "./features/provider/SetupServices";

{/* Customer */}
import CompleteProfile from "./features/customer/CompleteProfile";
import CustomerDashboard from "./features/customer/DashboardCustomer";

export default function Router() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<App />}>
          <Route index element={<Home />} />
          <Route path="services" element={<ServiceList />} />
          <Route path="providers" element={<ProviderList />} />
          <Route path="provider/:id" element={<ProviderProfile />} />

           {/* AUTH */}
          <Route path="login" element={<Login />} />
          <Route path="signup" element={<Signup />} />
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="verify-email" element={<VerifyEmail />} />
          <Route path="reset-password" element={<ResetPassword />} />
          <Route path="*" element={<NotFound />} />
          {/* Admin */}
          <Route path="admin/dashboard" element={<AdminDashboard />} />
          <Route path="admin/manage-services" element={<ManageServices />} />
          <Route path="admin/manage-users" element={<ManageUsers />} />
          <Route path="admin/manage-categories" element={<ManageCategories />} />
          <Route path="admin/reports" element={<AdminReports />} />
          <Route path="admin/notifications" element={<AdminNotifications />} />
          <Route path="admin/earnings" element={<AdminEarnings />} />
          <Route path="admin/disputes" element={<AdminDisputes />} />
        
          {/* Provider */}
          <Route path="provider/dashboard" element={<ProviderDashboard />} />
          <Route path="provider/complete-profile" element={<CompleteProfile />} />
          <Route path="provider/setup-service" element={<SetupService />} />
          <Route path="provider/my-services" element={<MyServices />} />


          <Route path="customer/dashboard" element={<CustomerDashboard />} />


        </Route>
      </Routes>
    </BrowserRouter>
  );
}
