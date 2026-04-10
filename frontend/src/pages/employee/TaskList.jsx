import { useState, useEffect } from 'react';
import API from '../../api/axios';
import DOMPurify from 'dompurify';

function TaskList() {
  const [tasks, setTasks] = useState([]);
  const [filter, setFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchTasks = async () => {
      try {
        const params = filter ? { status: filter, all: 'true' } : { all: 'true' };
        const response = await API.get('/employee/tasks', { params });
        setTasks(response.data);
      } catch (err) {
        setError('ไม่สามารถดึงข้อมูลงานได้');
      } finally {
        setLoading(false);
      }
    };
    fetchTasks();
  }, [filter]);

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-6">งานทั้งหมด</h1>

      <div className="flex gap-3 mb-6">
        <button
          onClick={() => setFilter('')}
          className={`px-4 py-2 rounded-lg ${filter === '' ? 'bg-blue-600 text-white' : 'bg-gray-200'}`}
        >
          ทั้งหมด
        </button>
        <button
          onClick={() => setFilter('Ongoing')}
          className={`px-4 py-2 rounded-lg ${filter === 'Ongoing' ? 'bg-yellow-500 text-white' : 'bg-gray-200'}`}
        >
          กำลังดำเนินงาน
        </button>
        <button
          onClick={() => setFilter('Completed')}
          className={`px-4 py-2 rounded-lg ${filter === 'Completed' ? 'bg-green-600 text-white' : 'bg-gray-200'}`}
        >
          เสร็จสิ้น
        </button>
      </div>

      {loading && <p className="text-gray-500">กำลังโหลด...</p>}
      {error && <p className="text-red-500">{error}</p>}

      {!loading && !error && tasks.length === 0 && (
        <p className="text-gray-500">ไม่มีงาน</p>
      )}

      <div className="flex flex-col gap-4">
        {tasks.map((task) => (
          <div
            key={task._id}
            className="bg-white rounded-lg shadow p-4 border-l-4"
            style={{ borderColor: task.status === 'Completed' ? '#16a34a' : '#eab308' }}
          >
            <div className="flex justify-between items-start">
              <h2 className="text-lg font-semibold">{task.title}</h2>
              <span className={`text-sm px-2 py-1 rounded-full ${task.status === 'Completed' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>
                {task.status === 'Completed' ? 'เสร็จสิ้น' : 'กำลังดำเนินงาน'}
              </span>
            </div>
            {task.description && (
              <p 
                className="text-gray-600 mt-1"
                dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(task.description) }} 
              />
            )}
            <div className="mt-2 text-sm text-gray-500 flex gap-4">
              <span className="text-blue-600 font-medium">
                ผู้รับผิดชอบ: {task.assignees?.map(a => `${a.first_name} ${a.last_name}`).join(', ')}
              </span>
              <span>มอบหมายโดย: {task.assigned_by?.first_name} {task.assigned_by?.last_name}</span>
              <span>Deadline: {new Date(task.deadline).toLocaleDateString('th-TH')}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default TaskList;
