import React from "react";
import ReactDOM from "react-dom/client";
import Router from "./router";
import { AuthProvider } from "./context/AuthContext"; // ✅ تأكد أن المسار صحيح
import "./index.css";
import { Toaster } from "react-hot-toast";


ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <AuthProvider>
      <Router />  {/* ✅ Router داخل AuthProvider */}
       <Toaster position="top-center" toastOptions={{ duration: 4000 }} />
    </AuthProvider>
  </React.StrictMode>
);
