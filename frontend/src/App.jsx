import { BrowserRouter, Routes, Route } from "react-router-dom";
import AdminDashboard from "./pages/admin/AdminDashboard.jsx";
import HRDashboard from "./pages/hr/HRDashboard.jsx";
import EmployeeDashboard from "./pages/employee/EmployeeDashboard.jsx";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Login />} />

        {/* Admin */}
        <Route path="/admin" element={<AdminDashboard />} />

        {/* HR */}
        <Route path="/hr" element={<HRDashboard />} />

        {/* Employee + Supervisor (หน้าเดียวกัน เช็ค is_supervisor ใน component) */}
        <Route path="/employee" element={<EmployeeDashboard />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
