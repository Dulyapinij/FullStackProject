import { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

function Dashboard() {
  const [tasks, setTasks] = useState([]);
  const [errorMsg, setErrorMsg] = useState('');
  const navigate = useNavigate();

  // useEffect จะทำงานอัตโนมัติทันทีที่เปิดหน้านี้ขึ้นมา
  useEffect(() => {
    const token = localStorage.getItem('token');
    
    // ถ้าไม่มี Token (ยังไม่ล็อกอิน) ให้เตะกลับไปหน้า Login
    if (!token) {
      navigate('/');
      return;
    }

    // ถ้ามี Token ก็ไปดึงข้อมูลงานมาโชว์
    fetchMyTasks(token);
  }, [navigate]);

  const fetchMyTasks = async (token) => {
    try {
      // จุดสำคัญ: แนบ Token ไปกับ Header เพื่อยืนยันตัวตน
      const response = await axios.get('https://localhost:4001/api/employee/tasks', {
        headers: {
          Authorization: `Bearer ${token}` // โชว์บัตรผ่านให้ยามดู
        }
      });
      
      setTasks(response.data); // เอาข้อมูลที่ได้มาเก็บลง State
    } catch (error) {
      console.error(error);
      setErrorMsg('ไม่สามารถดึงข้อมูลงานได้ (คุณอาจจะไม่ได้ล็อกอินด้วยไอดี Employee)');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token'); // ทิ้งบัตรผ่าน
    navigate('/'); // เด้งกลับหน้า Login
  };

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-4xl mx-auto">
        
        {/* ส่วนหัว */}
        <div className="flex justify-between items-center bg-white p-6 rounded-lg shadow mb-6">
          <h1 className="text-2xl font-bold text-gray-800">My Tasks</h1>
          <button 
            onClick={handleLogout}
            className="bg-red-500 text-white px-4 py-2 rounded hover:bg-red-600 transition"
          >
            Logout
          </button>
        </div>

        {errorMsg && (
          <div className="bg-red-100 text-red-700 p-4 rounded-lg mb-6 shadow">
            {errorMsg}
          </div>
        )}

        {/* ส่วนแสดงรายการงาน */}
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <div className="p-4 border-b bg-blue-50">
            <h2 className="font-semibold text-blue-800">รายการงานของคุณ</h2>
          </div>
          
          <div className="p-6">
            {tasks.length === 0 && !errorMsg ? (
              <p className="text-gray-500 text-center py-8">🎉 เย้! ตอนนี้คุณไม่มีงานค้างเลย</p>
            ) : (
              <div className="space-y-4">
                {tasks.map((task, index) => (
                  <div key={index} className="border p-4 rounded-lg hover:shadow-md transition">
                    <div className="flex justify-between items-start">
                      <div>
                        <h3 className="font-bold text-lg text-gray-800">{task.title}</h3>
                        <p className="text-gray-600 mt-1">{task.description}</p>
                      </div>
                      <span className={`px-3 py-1 rounded-full text-sm font-semibold ${
                        task.status === 'Completed' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'
                      }`}>
                        {task.status || 'Ongoing'}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}

export default Dashboard;