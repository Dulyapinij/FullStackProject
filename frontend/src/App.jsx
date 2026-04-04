import { BrowserRouter, Routes, Route } from "react-router-dom";
import AdminDashboard from "./pages/admin/AdminDashboard.jsx";
import HRDashboard from "./pages/hr/HRDashboard.jsx";
import EmployeeDashboard from "./pages/employee/EmployeeDashboard.jsx";
import Login from "./pages/Login.jsx";
import Callback from "./pages/auth/Callback.jsx";
import Setup2FA from "./pages/auth/Setup2FA.jsx";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/admin" element={<AdminDashboard />} />
        <Route path="/hr" element={<HRDashboard />} />
        <Route path="/employee" element={<EmployeeDashboard />} />
        <Route path="/auth/callback" element={<Callback />} />
        <Route path="/2fa/setup" element={<Setup2FA />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
