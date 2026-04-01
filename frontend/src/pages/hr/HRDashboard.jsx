import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import API from '../../api/axios';

function HRDashboard() {
  const [activeTab, setActiveTab] = useState('employee');
  const [employees, setEmployees] = useState([]);
  const [employeesLoading, setEmployeesLoading] = useState(false);
  const [materials, setMaterials] = useState([]);
  const [materialsLoading, setMaterialsLoading] = useState(false);
  const [logs, setLogs] = useState([]);
  const [logsLoading, setLogsLoading] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  const { register: regEmp, handleSubmit: handleEmp, reset: resetEmp, formState: { errors: errorsEmp, isSubmitting: isSubmittingEmp } } = useForm();
  const { register: regMat, handleSubmit: handleMat, reset: resetMat, formState: { errors: errorsMat, isSubmitting: isSubmittingMat } } = useForm();

  const showMessage = (type, msg) => {
    if (type === 'success') { setSuccess(msg); setError(''); }
    else { setError(msg); setSuccess(''); }
  };

  const onCreateEmployee = async (data) => {
    try {
      await API.post('/hr/employee', data);
      showMessage('success', `สร้าง Employee สำเร็จ (${data.email})`);
      resetEmp();
    } catch (err) {
      showMessage('error', err.response?.data?.message || 'เกิดข้อผิดพลาด');
    }
  };

  const onAddMaterial = async (data) => {
    try {
      await API.post('/hr/learning-materials', data);
      showMessage('success', `เพิ่มเอกสาร "${data.title}" สำเร็จ`);
      resetMat();
      fetchMaterials();
    } catch (err) {
      showMessage('error', err.response?.data?.message || 'เกิดข้อผิดพลาด');
    }
  };

  const fetchMaterials = async () => {
    setMaterialsLoading(true);
    try {
      const response = await API.get('/hr/learning-materials');
      setMaterials(response.data);
    } catch (err) {
      showMessage('error', 'ไม่สามารถดึงข้อมูลเอกสารได้');
    } finally {
      setMaterialsLoading(false);
    }
  };

  const handleDeleteMaterial = async (id, title) => {
    try {
      await API.delete(`/hr/learning-materials/${id}`);
      showMessage('success', `ลบเอกสาร "${title}" สำเร็จ`);
      fetchMaterials();
    } catch (err) {
      showMessage('error', err.response?.data?.message || 'เกิดข้อผิดพลาด');
    }
  };

  const fetchEmployees = async () => {
    setEmployeesLoading(true);
    try {
      const response = await API.get('/hr/employees');
      setEmployees(response.data);
    } catch (err) {
      showMessage('error', 'ไม่สามารถดึงข้อมูล Employee ได้');
    } finally {
      setEmployeesLoading(false);
    }
  };

  const handleToggleSupervisor = async (emp) => {
    try {
      await API.patch(`/hr/employee/${emp._id}/supervisor`, { is_supervisor: !emp.is_supervisor });
      showMessage('success', `${emp.is_supervisor ? 'ถอน' : 'แต่งตั้ง'} Supervisor สำเร็จ`);
      fetchEmployees();
    } catch (err) {
      showMessage('error', err.response?.data?.message || 'เกิดข้อผิดพลาด');
    }
  };

  const handleToggleStatus = async (emp) => {
    const newStatus = emp.status === 'Active' ? 'Disabled' : 'Active';
    try {
      await API.patch(`/hr/employee/${emp._id}/status`, { status: newStatus });
      showMessage('success', `${newStatus === 'Active' ? 'เปิด' : 'ปิด'}บัญชี ${emp.first_name} สำเร็จ`);
      fetchEmployees();
    } catch (err) {
      showMessage('error', err.response?.data?.message || 'เกิดข้อผิดพลาด');
    }
  };

  const fetchLogs = async () => {
    setLogsLoading(true);
    try {
      const response = await API.get('/hr/logs');
      setLogs(response.data);
    } catch (err) {
      showMessage('error', 'ไม่สามารถดึง log ได้');
    } finally {
      setLogsLoading(false);
    }
  };

  useEffect(() => {
    if (activeTab === 'logs') fetchLogs();
    if (activeTab === 'manage') fetchEmployees();
    if (activeTab === 'materials') fetchMaterials();
  }, [activeTab]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.href = '/';
  };

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Navbar */}
      <div className="bg-white shadow px-6 py-4 flex justify-between items-center">
        <h1 className="text-xl font-bold text-green-600">HR Dashboard</h1>
        <button onClick={handleLogout} className="bg-red-500 text-white px-4 py-2 rounded-lg hover:bg-red-600">
          Logout
        </button>
      </div>

      {/* Tabs */}
      <div className="bg-white border-b px-6 flex gap-4">
        {[
          { key: 'employee', label: 'สร้าง Employee' },
          { key: 'manage', label: 'จัดการ Employee' },
          { key: 'materials', label: 'เอกสาร' },
          { key: 'logs', label: 'Log' },
        ].map((tab) => (
          <button
            key={tab.key}
            onClick={() => { setActiveTab(tab.key); setSuccess(''); setError(''); }}
            className={`py-3 px-4 border-b-2 font-medium ${activeTab === tab.key ? 'border-green-600 text-green-600' : 'border-transparent text-gray-500'}`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="p-6 max-w-3xl mx-auto mt-4">
        {success && <p className="text-green-600 bg-green-50 p-3 rounded mb-4">{success}</p>}
        {error && <p className="text-red-600 bg-red-50 p-3 rounded mb-4">{error}</p>}

        {activeTab === 'employee' && (
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-lg font-bold mb-4">สร้าง Employee ใหม่</h2>
            <form onSubmit={handleEmp(onCreateEmployee)} className="flex flex-col gap-4">
              <div className="flex gap-4">
                <div className="flex-1">
                  <label className="block text-gray-700 mb-1">ชื่อ</label>
                  <input {...regEmp('first_name', { required: 'กรุณากรอกชื่อ' })}
                    className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500" />
                  {errorsEmp.first_name && <p className="text-red-500 text-sm mt-1">{errorsEmp.first_name.message}</p>}
                </div>
                <div className="flex-1">
                  <label className="block text-gray-700 mb-1">นามสกุล</label>
                  <input {...regEmp('last_name', { required: 'กรุณากรอกนามสกุล' })}
                    className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500" />
                  {errorsEmp.last_name && <p className="text-red-500 text-sm mt-1">{errorsEmp.last_name.message}</p>}
                </div>
              </div>
              <div>
                <label className="block text-gray-700 mb-1">Email</label>
                <input type="email" {...regEmp('email', { required: 'กรุณากรอก Email' })}
                  className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500" />
                {errorsEmp.email && <p className="text-red-500 text-sm mt-1">{errorsEmp.email.message}</p>}
              </div>
              <div>
                <label className="block text-gray-700 mb-1">Password</label>
                <input type="password" {...regEmp('password', { required: 'กรุณากรอก Password', minLength: { value: 6, message: 'Password ต้องมีอย่างน้อย 6 ตัว' } })}
                  className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500" />
                {errorsEmp.password && <p className="text-red-500 text-sm mt-1">{errorsEmp.password.message}</p>}
              </div>
              <button type="submit" disabled={isSubmittingEmp}
                className="bg-green-600 text-white py-2 rounded-lg hover:bg-green-700 disabled:opacity-50">
                {isSubmittingEmp ? 'กำลังสร้าง...' : 'สร้าง Employee'}
              </button>
            </form>
          </div>
        )}

        {activeTab === 'manage' && (
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-lg font-bold mb-4">จัดการ Employee</h2>
            {employeesLoading && <p className="text-gray-500">กำลังโหลด...</p>}
            {!employeesLoading && employees.length === 0 && <p className="text-gray-500">ไม่มี Employee ในความดูแล</p>}
            <div className="flex flex-col gap-3">
              {employees.map((emp) => (
                <div key={emp._id} className="border rounded-lg p-4 flex justify-between items-center">
                  <div>
                    <p className="font-medium">{emp.first_name} {emp.last_name}</p>
                    <p className="text-sm text-gray-500">{emp.email}</p>
                    <div className="flex gap-2 mt-1">
                      {emp.is_supervisor && (
                        <span className="text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full">Supervisor</span>
                      )}
                      <span className={`text-xs px-2 py-0.5 rounded-full ${emp.status === 'Active' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                        {emp.status}
                      </span>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleToggleSupervisor(emp)}
                      className={`px-3 py-1 rounded text-sm ${emp.is_supervisor ? 'bg-yellow-100 text-yellow-700 hover:bg-yellow-200' : 'bg-blue-100 text-blue-700 hover:bg-blue-200'}`}
                    >
                      {emp.is_supervisor ? 'ถอน Supervisor' : 'แต่งตั้ง Supervisor'}
                    </button>
                    <button
                      onClick={() => handleToggleStatus(emp)}
                      className={`px-3 py-1 rounded text-sm ${emp.status === 'Active' ? 'bg-red-100 text-red-700 hover:bg-red-200' : 'bg-green-100 text-green-700 hover:bg-green-200'}`}
                    >
                      {emp.status === 'Active' ? 'Disable' : 'Enable'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'materials' && (
          <div className="flex flex-col gap-4">
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-lg font-bold mb-4">เอกสารทั้งหมด</h2>
              {materialsLoading && <p className="text-gray-500">กำลังโหลด...</p>}
              {!materialsLoading && materials.length === 0 && <p className="text-gray-500">ไม่มีเอกสาร</p>}
              <div className="flex flex-col gap-2">
                {materials.map((mat) => (
                  <div key={mat._id} className="border rounded p-3 flex justify-between items-center">
                    <div>
                      <p className="font-medium">{mat.title}</p>
                      {mat.description && <p className="text-sm text-gray-500">{mat.description}</p>}
                    </div>
                    <button
                      onClick={() => handleDeleteMaterial(mat._id, mat.title)}
                      className="bg-red-100 text-red-700 px-3 py-1 rounded text-sm hover:bg-red-200"
                    >
                      ลบ
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-lg font-bold mb-4">เพิ่มเอกสารการเรียนรู้</h2>
              <form onSubmit={handleMat(onAddMaterial)} className="flex flex-col gap-4">
              <div>
                <label className="block text-gray-700 mb-1">ชื่อเอกสาร</label>
                <input {...regMat('title', { required: 'กรุณากรอกชื่อเอกสาร' })}
                  className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500" />
                {errorsMat.title && <p className="text-red-500 text-sm mt-1">{errorsMat.title.message}</p>}
              </div>
              <div>
                <label className="block text-gray-700 mb-1">คำอธิบาย</label>
                <textarea {...regMat('description')} rows={3}
                  className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500" />
              </div>
              <div>
                <label className="block text-gray-700 mb-1">URL เอกสาร</label>
                <input {...regMat('document_url', { required: 'กรุณากรอก URL' })}
                  className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500" />
                {errorsMat.document_url && <p className="text-red-500 text-sm mt-1">{errorsMat.document_url.message}</p>}
              </div>
              <button type="submit" disabled={isSubmittingMat}
                className="bg-green-600 text-white py-2 rounded-lg hover:bg-green-700 disabled:opacity-50">
                {isSubmittingMat ? 'กำลังเพิ่ม...' : 'เพิ่มเอกสาร'}
              </button>
            </form>
            </div>
          </div>
        )}

        {activeTab === 'logs' && (
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-lg font-bold mb-4">Log การทำงาน</h2>
            {logsLoading && <p className="text-gray-500">กำลังโหลด...</p>}
            {!logsLoading && logs.length === 0 && <p className="text-gray-500">ไม่มี log</p>}
            <div className="flex flex-col gap-2">
              {logs.map((log) => (
                <div key={log._id} className="border rounded p-3 text-sm">
                  <div className="flex justify-between">
                    <span className="font-medium">{log.action}</span>
                    <span className="text-gray-400">{new Date(log.createdAt).toLocaleString('th-TH')}</span>
                  </div>
                  <p className="text-gray-600 mt-1">โดย: {log.user_id?.first_name} {log.user_id?.last_name}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default HRDashboard;
