import { useState, useEffect } from 'react';
import API from '../../api/axios';

function WorkPage() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchTasks = async () => {
    try {
      const response = await API.get('/employee/tasks', { params: { status: 'Ongoing' } });
      setTasks(response.data);
    } catch (err) {
      setError('ไม่สามารถดึงข้อมูลงานได้');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  const handleComplete = async (taskId) => {
    try {
      await API.patch(`/employee/tasks/${taskId}/complete`);
      fetchTasks();
    } catch (err) {
      alert('ไม่สามารถอัปเดตสถานะงานได้');
    }
  };

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-6">งานของฉัน</h1>

      {loading && <p className="text-gray-500">กำลังโหลด...</p>}
      {error && <p className="text-red-500">{error}</p>}

      {!loading && !error && tasks.length === 0 && (
        <p className="text-gray-500">ไม่มีงานที่กำลังดำเนินการอยู่</p>
      )}

      <div className="flex flex-col gap-4">
        {tasks.map((task) => (
          <div key={task._id} className="bg-white rounded-lg shadow p-4 border-l-4 border-yellow-400">
            <div className="flex justify-between items-start">
              <div>
                <h2 className="text-lg font-semibold">{task.title}</h2>
                {task.description && (
                  <p className="text-gray-600 mt-1">{task.description}</p>
                )}
                <div className="mt-2 text-sm text-gray-500 flex gap-4">
                  <span>มอบหมายโดย: {task.assigned_by?.first_name} {task.assigned_by?.last_name}</span>
                  <span>Deadline: {new Date(task.deadline).toLocaleDateString('th-TH')}</span>
                </div>
              </div>
              <button
                onClick={() => handleComplete(task._id)}
                className="ml-4 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 whitespace-nowrap"
              >
                เสร็จสิ้น
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default WorkPage;
