import { useState } from 'react';
import { useForm } from 'react-hook-form';
import API from '../../api/axios';

function AdminDashboard() {
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm();

  const onSubmit = async (data) => {
    setSuccess('');
    setError('');
    try {
      await API.post('/admin/hr', data);
      setSuccess(`สร้าง HR Officer สำเร็จ (${data.email})`);
      reset();
    } catch (err) {
      setError(err.response?.data?.message || 'เกิดข้อผิดพลาด');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.href = '/';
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

      <div className="p-6 max-w-lg mx-auto mt-8">
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-lg font-bold mb-4">เพิ่ม HR Officer</h2>

          {success && <p className="text-green-600 bg-green-50 p-3 rounded mb-4">{success}</p>}
          {error && <p className="text-red-600 bg-red-50 p-3 rounded mb-4">{error}</p>}

          <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
            <div className="flex gap-4">
              <div className="flex-1">
                <label className="block text-gray-700 mb-1">ชื่อ</label>
                <input
                  {...register('first_name', { required: 'กรุณากรอกชื่อ' })}
                  className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                {errors.first_name && <p className="text-red-500 text-sm mt-1">{errors.first_name.message}</p>}
              </div>
              <div className="flex-1">
                <label className="block text-gray-700 mb-1">นามสกุล</label>
                <input
                  {...register('last_name', { required: 'กรุณากรอกนามสกุล' })}
                  className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                {errors.last_name && <p className="text-red-500 text-sm mt-1">{errors.last_name.message}</p>}
              </div>
            </div>

            <div>
              <label className="block text-gray-700 mb-1">Email</label>
              <input
                type="email"
                {...register('email', { required: 'กรุณากรอก Email' })}
                className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              {errors.email && <p className="text-red-500 text-sm mt-1">{errors.email.message}</p>}
            </div>

            <div>
              <label className="block text-gray-700 mb-1">Password</label>
              <input
                type="password"
                {...register('password', { required: 'กรุณากรอก Password', minLength: { value: 6, message: 'Password ต้องมีอย่างน้อย 6 ตัว' } })}
                className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              {errors.password && <p className="text-red-500 text-sm mt-1">{errors.password.message}</p>}
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50"
            >
              {isSubmitting ? 'กำลังสร้าง...' : 'สร้าง HR Officer'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

export default AdminDashboard;
