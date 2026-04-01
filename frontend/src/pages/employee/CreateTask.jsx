import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import API from '../../api/axios';

function CreateTask() {
  const [employees, setEmployees] = useState([]);
  const [selectedIds, setSelectedIds] = useState([]);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm();

  useEffect(() => {
    API.get('/supervisor/employees')
      .then((res) => setEmployees(res.data))
      .catch(() => setError('ไม่สามารถดึงรายชื่อพนักงานได้'));
  }, []);

  const toggleEmployee = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const onSubmit = async (data) => {
    if (selectedIds.length === 0) {
      setError('กรุณาเลือกพนักงานอย่างน้อย 1 คน');
      return;
    }
    setError('');
    try {
      await API.post('/supervisor/tasks', {
        title: data.title,
        description: data.description,
        deadline: data.deadline,
        assignees: selectedIds,
      });
      setSuccess(`สร้างงาน "${data.title}" สำเร็จ`);
      reset();
      setSelectedIds([]);
    } catch (err) {
      setError(err.response?.data?.message || 'เกิดข้อผิดพลาด');
    }
  };

  return (
    <div className="p-6 max-w-2xl">
      <h1 className="text-2xl font-bold mb-6">สร้างและมอบหมายงาน</h1>

      {success && <p className="text-green-600 bg-green-50 p-3 rounded mb-4">{success}</p>}
      {error && <p className="text-red-600 bg-red-50 p-3 rounded mb-4">{error}</p>}

      <form onSubmit={handleSubmit(onSubmit)} className="bg-white rounded-lg shadow p-6 flex flex-col gap-4">
        <div>
          <label className="block text-gray-700 mb-1">ชื่องาน</label>
          <input
            {...register('title', { required: 'กรุณากรอกชื่องาน' })}
            className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          {errors.title && <p className="text-red-500 text-sm mt-1">{errors.title.message}</p>}
        </div>

        <div>
          <label className="block text-gray-700 mb-1">รายละเอียด</label>
          <textarea
            {...register('description')}
            rows={3}
            className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div>
          <label className="block text-gray-700 mb-1">Deadline</label>
          <input
            type="date"
            {...register('deadline', { required: 'กรุณากำหนด deadline' })}
            className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          {errors.deadline && <p className="text-red-500 text-sm mt-1">{errors.deadline.message}</p>}
        </div>

        <div>
          <label className="block text-gray-700 mb-2">มอบหมายให้พนักงาน (เลือกได้หลายคน)</label>
          <div className="border rounded-lg divide-y max-h-60 overflow-y-auto">
            {employees.map((emp) => (
              <label key={emp._id} className="flex items-center gap-3 px-4 py-2 hover:bg-gray-50 cursor-pointer">
                <input
                  type="checkbox"
                  checked={selectedIds.includes(emp._id)}
                  onChange={() => toggleEmployee(emp._id)}
                  className="w-4 h-4"
                />
                <span className="flex-1">{emp.first_name} {emp.last_name}</span>
                {emp.is_supervisor && (
                  <span className="text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full">Supervisor</span>
                )}
              </label>
            ))}
            {employees.length === 0 && (
              <p className="px-4 py-3 text-gray-400 text-sm">ไม่มีพนักงาน</p>
            )}
          </div>
          {selectedIds.length > 0 && (
            <p className="text-sm text-blue-600 mt-1">เลือกแล้ว {selectedIds.length} คน</p>
          )}
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50"
        >
          {isSubmitting ? 'กำลังสร้าง...' : 'สร้างงาน'}
        </button>
      </form>
    </div>
  );
}

export default CreateTask;
