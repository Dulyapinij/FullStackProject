import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import API from '../../api/axios';

function HRDashboard() {
  const [activeTab, setActiveTab] = useState('employee');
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
  }, [activeTab]);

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

      <div className="p-6 max-w-2xl mx-auto mt-4">
        {success && <p className="text-green-600 bg-green-50 p-3 rounded mb-4">{success}</p>}
        {error && <p className="text-red-600 bg-red-50 p-3 rounded mb-4">{error}</p>}

        {/* Tab: สร้าง Employee */}
        {activeTab === 'employee' && (
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-lg font-bold mb-4">สร้าง Employee ใหม่</h2>
            <form onSubmit={handleEmp(onCreateEmployee)} className="flex flex-col gap-4">
              <div className="flex gap-4">
                <div className="flex-1">
                  <label className="block text-gray-700 mb-1">ชื่อ</label>
                  <input
                    {...regEmp('first_name', { required: 'กรุณากรอกชื่อ' })}
                    className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                  />
                  {errorsEmp.first_name && <p className="text-red-500 text-sm mt-1">{errorsEmp.first_name.message}</p>}
                </div>
                <div className="flex-1">
                  <label className="block text-gray-700 mb-1">นามสกุล</label>
                  <input
                    {...regEmp('last_name', { required: 'กรุณากรอกนามสกุล' })}
                    className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                  />
                  {errorsEmp.last_name && <p className="text-red-500 text-sm mt-1">{errorsEmp.last_name.message}</p>}
                </div>
              </div>
              <div>
                <label className="block text-gray-700 mb-1">Email</label>
                <input
                  type="email"
                  {...regEmp('email', { required: 'กรุณากรอก Email' })}
                  className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                />
                {errorsEmp.email && <p className="text-red-500 text-sm mt-1">{errorsEmp.email.message}</p>}
              </div>
              <div>
                <label className="block text-gray-700 mb-1">Password</label>
                <input
                  type="password"
                  {...regEmp('password', { required: 'กรุณากรอก Password', minLength: { value: 6, message: 'Password ต้องมีอย่างน้อย 6 ตัว' } })}
                  className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                />
                {errorsEmp.password && <p className="text-red-500 text-sm mt-1">{errorsEmp.password.message}</p>}
              </div>
              <button
                type="submit"
                disabled={isSubmittingEmp}
                className="bg-green-600 text-white py-2 rounded-lg hover:bg-green-700 disabled:opacity-50"
              >
                {isSubmittingEmp ? 'กำลังสร้าง...' : 'สร้าง Employee'}
              </button>
            </form>
          </div>
        )}

        {/* Tab: เอกสาร */}
        {activeTab === 'materials' && (
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-lg font-bold mb-4">เพิ่มเอกสารการเรียนรู้</h2>
            <form onSubmit={handleMat(onAddMaterial)} className="flex flex-col gap-4">
              <div>
                <label className="block text-gray-700 mb-1">ชื่อเอกสาร</label>
                <input
                  {...regMat('title', { required: 'กรุณากรอกชื่อเอกสาร' })}
                  className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                />
                {errorsMat.title && <p className="text-red-500 text-sm mt-1">{errorsMat.title.message}</p>}
              </div>
              <div>
                <label className="block text-gray-700 mb-1">คำอธิบาย</label>
                <textarea
                  {...regMat('description')}
                  rows={3}
                  className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                />
              </div>
              <div>
                <label className="block text-gray-700 mb-1">URL เอกสาร</label>
                <input
                  {...regMat('document_url', { required: 'กรุณากรอก URL' })}
                  className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                />
                {errorsMat.document_url && <p className="text-red-500 text-sm mt-1">{errorsMat.document_url.message}</p>}
              </div>
              <button
                type="submit"
                disabled={isSubmittingMat}
                className="bg-green-600 text-white py-2 rounded-lg hover:bg-green-700 disabled:opacity-50"
              >
                {isSubmittingMat ? 'กำลังเพิ่ม...' : 'เพิ่มเอกสาร'}
              </button>
            </form>
          </div>
        )}

        {/* Tab: Log */}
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
                  <p className="text-gray-600 mt-1">
                    โดย: {log.user_id?.first_name} {log.user_id?.last_name}
                  </p>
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
