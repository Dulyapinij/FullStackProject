import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import API from '../../api/axios';

function AdminDashboard() {
  const [activeTab, setActiveTab] = useState('create-hr');
  const [users, setUsers] = useState([]);
  const [usersLoading, setUsersLoading] = useState(false);
  const [logs, setLogs] = useState([]);
  const [logsLoading, setLogsLoading] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm();

  const showMessage = (type, msg) => {
    if (type === 'success') { setSuccess(msg); setError(''); }
    else { setError(msg); setSuccess(''); }
  };

  const onSubmit = async (data) => {
    try {
      await API.post('/admin/hr', data);
      showMessage('success', `สร้าง HR Officer สำเร็จ (${data.email})`);
      reset();
    } catch (err) {
      showMessage('error', err.response?.data?.message || 'เกิดข้อผิดพลาด');
    }
  };

  const fetchUsers = async () => {
    setUsersLoading(true);
    try {
      const response = await API.get('/admin/users');
      setUsers(response.data);
    } catch {
      showMessage('error', 'ไม่สามารถดึงข้อมูล User ได้');
    } finally {
      setUsersLoading(false);
    }
  };

  const fetchLogs = async () => {
    setLogsLoading(true);
    try {
      const response = await API.get('/admin/logs');
      setLogs(response.data);
    } catch {
      showMessage('error', 'ไม่สามารถดึง log ได้');
    } finally {
      setLogsLoading(false);
    }
  };

  useEffect(() => {
    if (activeTab === 'manage') fetchUsers();
    if (activeTab === 'logs') fetchLogs();
  }, [activeTab]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleToggleStatus = async (user) => {
    const newStatus = user.status === 'Active' ? 'Disabled' : 'Active';
    try {
      await API.patch(`/admin/users/${user._id}/status`, { status: newStatus });
      showMessage('success', `${newStatus === 'Active' ? 'เปิด' : 'ปิด'}บัญชี ${user.first_name} สำเร็จ`);
      fetchUsers();
    } catch (err) {
      showMessage('error', err.response?.data?.message || 'เกิดข้อผิดพลาด');
    }
  };

  const handleChangeRole = async (user, newRole) => {
    try {
      await API.patch(`/admin/users/${user._id}/role`, { new_role: newRole });
      showMessage('success', `เปลี่ยน role ${user.first_name} เป็น ${newRole} สำเร็จ`);
      fetchUsers();
    } catch (err) {
      showMessage('error', err.response?.data?.message || 'เกิดข้อผิดพลาด');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.href = '/';
  };

  const hrList = users.filter(u => u.role === 'HR Officer');

  const handleChangeHR = async (userId, hrId) => {
    try {
      await API.patch(`/admin/users/${userId}/hr`, { hr_id: hrId });
      showMessage('success', 'เปลี่ยน HR สำเร็จ');
      fetchUsers();
    } catch (err) {
      showMessage('error', err.response?.data?.message || 'เกิดข้อผิดพลาด');
    }
  };

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Navbar */}
      <div className="bg-white shadow px-6 py-4 flex justify-between items-center">
        <h1 className="text-xl font-bold text-blue-600">Admin Dashboard</h1>
        <button onClick={handleLogout} className="bg-red-500 text-white px-4 py-2 rounded-lg hover:bg-red-600">
          Logout
        </button>
      </div>

      {/* Tabs */}
      <div className="bg-white border-b px-6 flex gap-4">
        {[
          { key: 'create-hr', label: 'เพิ่ม HR Officer' },
          { key: 'manage', label: 'จัดการ User' },
          { key: 'logs', label: 'Log' },
        ].map((tab) => (
          <button
            key={tab.key}
            onClick={() => { setActiveTab(tab.key); setSuccess(''); setError(''); }}
            className={`py-3 px-4 border-b-2 font-medium ${activeTab === tab.key ? 'border-blue-600 text-blue-600' : 'border-transparent text-gray-500'}`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="p-6 max-w-4xl mx-auto mt-4">
        {success && <p className="text-green-600 bg-green-50 p-3 rounded mb-4">{success}</p>}
        {error && <p className="text-red-600 bg-red-50 p-3 rounded mb-4">{error}</p>}

        {activeTab === 'create-hr' && (
          <div className="bg-white rounded-lg shadow p-6 max-w-lg">
            <h2 className="text-lg font-bold mb-4">เพิ่ม HR Officer</h2>
            <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
              <div className="flex gap-4">
                <div className="flex-1">
                  <label className="block text-gray-700 mb-1">ชื่อ</label>
                  <input {...register('first_name', { required: 'กรุณากรอกชื่อ' })}
                    className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" />
                  {errors.first_name && <p className="text-red-500 text-sm mt-1">{errors.first_name.message}</p>}
                </div>
                <div className="flex-1">
                  <label className="block text-gray-700 mb-1">นามสกุล</label>
                  <input {...register('last_name', { required: 'กรุณากรอกนามสกุล' })}
                    className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" />
                  {errors.last_name && <p className="text-red-500 text-sm mt-1">{errors.last_name.message}</p>}
                </div>
              </div>
              <div>
                <label className="block text-gray-700 mb-1">Email</label>
                <input type="email" {...register('email', { required: 'กรุณากรอก Email' })}
                  className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" />
                {errors.email && <p className="text-red-500 text-sm mt-1">{errors.email.message}</p>}
              </div>
              <div>
                <label className="block text-gray-700 mb-1">Password</label>
                <input type="password" {...register('password', { required: 'กรุณากรอก Password', minLength: { value: 6, message: 'Password ต้องมีอย่างน้อย 6 ตัว' } })}
                  className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" />
                {errors.password && <p className="text-red-500 text-sm mt-1">{errors.password.message}</p>}
              </div>
              <button type="submit" disabled={isSubmitting}
                className="bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50">
                {isSubmitting ? 'กำลังสร้าง...' : 'สร้าง HR Officer'}
              </button>
            </form>
          </div>
        )}

        {activeTab === 'manage' && (
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-lg font-bold mb-4">จัดการ User ทั้งหมด</h2>
            {usersLoading && <p className="text-gray-500">กำลังโหลด...</p>}
            <div className="flex flex-col gap-3">
              {users.map((user) => (
                <div key={user._id} className="border rounded-lg p-4">
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="font-medium">{user.first_name} {user.last_name}</p>
                      <p className="text-sm text-gray-500">{user.email}</p>
                      <div className="flex gap-2 mt-1">
                        <span className="text-xs bg-gray-100 text-gray-700 px-2 py-0.5 rounded-full">{user.role}</span>
                        {user.is_supervisor && <span className="text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full">Supervisor</span>}
                        <span className={`text-xs px-2 py-0.5 rounded-full ${user.status === 'Active' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                          {user.status}
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-col gap-2 items-end">
                      <button
                        onClick={() => handleToggleStatus(user)}
                        className={`px-3 py-1 rounded text-sm ${user.status === 'Active' ? 'bg-red-100 text-red-700 hover:bg-red-200' : 'bg-green-100 text-green-700 hover:bg-green-200'}`}
                      >
                        {user.status === 'Active' ? 'Disable' : 'Enable'}
                      </button>

                      <select
                        defaultValue={user.role}
                        onChange={(e) => handleChangeRole(user, e.target.value)}
                        className="text-sm border rounded px-2 py-1"
                      >
                        <option value="System Admin">System Admin</option>
                        <option value="HR Officer">HR Officer</option>
                        <option value="Employee">Employee</option>
                      </select>

                      {user.role === 'Employee' && hrList.length > 0 && (
                        <select
                          defaultValue={user.hr_in_charge || ''}
                          onChange={(e) => handleChangeHR(user._id, e.target.value)}
                          className="text-sm border rounded px-2 py-1"
                        >
                          <option value="" disabled>เปลี่ยน HR</option>
                          {hrList.map(hr => (
                            <option key={hr._id} value={hr._id}>{hr.first_name} {hr.last_name}</option>
                          ))}
                        </select>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'logs' && (
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-lg font-bold mb-4">Log ทั้งหมด</h2>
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
                    โดย: {log.user_id?.first_name} {log.user_id?.last_name} ({log.user_id?.role})
                  </p>
                  {log.target_user_id && (
                    <p className="text-gray-500">เป้าหมาย: {log.target_user_id?.first_name} {log.target_user_id?.last_name}</p>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default AdminDashboard;
