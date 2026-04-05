import { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import TaskList from './TaskList';
import WorkPage from './WorkPage';
import LearningMaterials from './LearningMaterials';
import MyLog from './MyLog';
import ScheduleView from './ScheduleView';
import CreateTask from './CreateTask';
import ManageSchedule from './ManageSchedule';

function EmployeeDashboard() {
  const navigate = useNavigate();
  useEffect(() => {
    const user = JSON.parse(localStorage.getItem('user'));
    if (!user || user.role !== 'Employee') navigate('/');
  }, [navigate]);

  const user = JSON.parse(localStorage.getItem('user'));
  const isSupervisor = user?.is_supervisor;
  const [searchParams] = useSearchParams();
  const [linkedMsg, setLinkedMsg] = useState('');
  const [linkedError, setLinkedError] = useState('');

  useEffect(() => {
    if (searchParams.get('linked') === 'true') {
      setLinkedMsg('เชื่อมต่อ GitHub สำเร็จแล้ว');
    }
    if (searchParams.get('error') === 'already_linked') {
      setLinkedError('GitHub account นี้ถูกผูกกับบัญชีอื่นไปแล้ว');
    }
  }, []);

  const menus = [
    { key: 'tasks', label: 'งานทั้งหมด' },
    { key: 'work', label: 'ทำงาน' },
    { key: 'materials', label: 'เอกสาร' },
    { key: 'schedule', label: 'ตารางงาน' },
    { key: 'logs', label: 'Log ของฉัน' },
    ...(isSupervisor ? [
      { key: 'create-task', label: 'สร้างงาน' },
      { key: 'manage-schedule', label: 'จัดตารางงาน' },
    ] : []),
  ];

  const [activeTab, setActiveTab] = useState('tasks');

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.href = '/';
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'tasks': return <TaskList />;
      case 'work': return <WorkPage />;
      case 'materials': return <LearningMaterials />;
      case 'schedule': return <ScheduleView />;
      case 'logs': return <MyLog />;
      case 'create-task': return <CreateTask />;
      case 'manage-schedule': return <ManageSchedule />;
      default: return null;
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-gray-100">
      <div className="bg-white shadow px-6 py-4 flex justify-between items-center">
        <div>
          <h1 className="text-xl font-bold text-blue-600">
            {isSupervisor ? 'Supervisor Dashboard' : 'Employee Dashboard'}
          </h1>
          <p className="text-sm text-gray-500">{user?.first_name} {user?.last_name}</p>
        </div>
        <div className="flex gap-2">
          <a
            href={`http://localhost:4001/api/auth/github/link/start?token=${localStorage.getItem('token')}`}
            className="bg-gray-900 text-white px-4 py-2 rounded-lg hover:bg-gray-700"
          >
            เชื่อมต่อ GitHub
          </a>
          <button onClick={handleLogout} className="bg-red-500 text-white px-4 py-2 rounded-lg hover:bg-red-600">
            Logout
          </button>
        </div>
      </div>

      {linkedMsg && (
        <div className="bg-green-100 text-green-700 text-sm text-center py-2">
          {linkedMsg}
        </div>
      )}
      {linkedError && (
        <div className="bg-red-100 text-red-700 text-sm text-center py-2">
          {linkedError}
        </div>
      )}

      <div className="flex flex-1">
        <div className="w-48 bg-white shadow-sm flex flex-col gap-1 p-3">
          {menus.map((menu) => (
            <button
              key={menu.key}
              onClick={() => setActiveTab(menu.key)}
              className={`text-left px-4 py-2 rounded-lg text-sm font-medium ${
                activeTab === menu.key
                  ? 'bg-blue-600 text-white'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              {menu.label}
            </button>
          ))}
        </div>

        <div className="flex-1">
          {renderContent()}
        </div>
      </div>
    </div>
  );
}

export default EmployeeDashboard;
