import { useState, useEffect } from 'react';
import API from '../../api/axios';

function toYMD(date) {
  return date.toISOString().split('T')[0];
}

function ManageSchedule() {
  const [employees, setEmployees] = useState([]);
  const [selectedEmp, setSelectedEmp] = useState('');
  const [selectedDate, setSelectedDate] = useState('');
  const [isWorking, setIsWorking] = useState(true);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // Min date = today + 3 days (backend requires 3 days in advance)
  const minDate = (() => {
    const d = new Date();
    d.setDate(d.getDate() + 3);
    return toYMD(d);
  })();

  useEffect(() => {
    API.get('/supervisor/employees')
      .then((res) => setEmployees(res.data))
      .catch(() => setError('ไม่สามารถดึงรายชื่อพนักงานได้'));
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedEmp || !selectedDate) {
      setError('กรุณาเลือกพนักงานและวันที่');
      return;
    }
    setLoading(true);
    setError('');
    setSuccess('');
    try {
      await API.post('/supervisor/schedule', {
        employee_id: selectedEmp,
        work_date: selectedDate,
        is_working: isWorking,
      });
      const emp = employees.find((e) => e._id === selectedEmp);
      const name = emp ? `${emp.first_name} ${emp.last_name}` : '';
      setSuccess(
        `${isWorking ? 'เพิ่ม' : 'ลบ'}ตารางงาน ${name} วันที่ ${new Date(selectedDate).toLocaleDateString('th-TH')} สำเร็จ`
      );
    } catch (err) {
      setError(err.response?.data?.message || 'เกิดข้อผิดพลาด');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 max-w-lg">
      <h1 className="text-2xl font-bold mb-6">จัดตารางงาน</h1>

      {success && <p className="text-green-600 bg-green-50 p-3 rounded mb-4">{success}</p>}
      {error && <p className="text-red-600 bg-red-50 p-3 rounded mb-4">{error}</p>}

      <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow p-6 flex flex-col gap-4">
        <div>
          <label className="block text-gray-700 mb-1">พนักงาน</label>
          <select
            value={selectedEmp}
            onChange={(e) => setSelectedEmp(e.target.value)}
            className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">-- เลือกพนักงาน --</option>
            {employees.map((emp) => (
              <option key={emp._id} value={emp._id}>
                {emp.first_name} {emp.last_name}{emp.is_supervisor ? ' (Supervisor)' : ''}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-gray-700 mb-1">วันที่ทำงาน</label>
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            min={minDate}
            className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <p className="text-xs text-gray-400 mt-1">ต้องกำหนดล่วงหน้าอย่างน้อย 3 วัน</p>
        </div>

        <div>
          <label className="block text-gray-700 mb-2">การดำเนินการ</label>
          <div className="flex gap-4">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="radio"
                checked={isWorking === true}
                onChange={() => setIsWorking(true)}
                className="w-4 h-4"
              />
              <span className="text-green-700">เพิ่มวันทำงาน</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="radio"
                checked={isWorking === false}
                onChange={() => setIsWorking(false)}
                className="w-4 h-4"
              />
              <span className="text-red-700">ยกเลิกวันทำงาน</span>
            </label>
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50"
        >
          {loading ? 'กำลังบันทึก...' : 'บันทึกตารางงาน'}
        </button>
      </form>
    </div>
  );
}

export default ManageSchedule;
