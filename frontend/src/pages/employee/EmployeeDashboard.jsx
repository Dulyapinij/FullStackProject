import { useState } from 'react';
import TaskList from './TaskList';
import WorkPage from './WorkPage';

function EmployeeDashboard() {
  const user = JSON.parse(localStorage.getItem('user'));
  const isSupervisor = user?.is_supervisor;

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
      case 'materials': return <div className="p-6 text-gray-500">เอกสาร (coming soon)</div>;
      case 'schedule': return <div className="p-6 text-gray-500">ตารางงาน (coming soon)</div>;
      case 'logs': return <div className="p-6 text-gray-500">Log (coming soon)</div>;
      case 'create-task': return <div className="p-6 text-gray-500">สร้างงาน (coming soon)</div>;
      case 'manage-schedule': return <div className="p-6 text-gray-500">จัดตารางงาน (coming soon)</div>;
      default: return null;
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-gray-100">
      {/* Navbar */}
      <div className="bg-white shadow px-6 py-4 flex justify-between items-center">
        <div>
          <h1 className="text-xl font-bold text-blue-600">
            {isSupervisor ? 'Supervisor Dashboard' : 'Employee Dashboard'}
          </h1>
          <p className="text-sm text-gray-500">{user?.first_name} {user?.last_name}</p>
        </div>
        <button onClick={handleLogout} className="bg-red-500 text-white px-4 py-2 rounded-lg hover:bg-red-600">
          Logout
        </button>
      </div>

      <div className="flex flex-1">
        {/* Sidebar */}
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

        {/* Content */}
        <div className="flex-1">
          {renderContent()}
        </div>
      </div>
    </div>
  );
}

export default EmployeeDashboard;
