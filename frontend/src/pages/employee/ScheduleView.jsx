import { useState, useEffect } from 'react';
import API from '../../api/axios';

const DAY_LABELS = ['จันทร์', 'อังคาร', 'พุธ', 'พฤหัส', 'ศุกร์', 'เสาร์', 'อาทิตย์'];

function getMonday(date) {
  const d = new Date(date);
  const day = d.getDay() || 7;
  d.setDate(d.getDate() - day + 1);
  d.setHours(0, 0, 0, 0);
  return d;
}

function toYMD(date) {
  return date.toISOString().split('T')[0];
}

function ScheduleView() {
  const [weekStart, setWeekStart] = useState(() => getMonday(new Date()));
  const [schedules, setSchedules] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const weekDays = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(weekStart);
    d.setDate(weekStart.getDate() + i);
    return d;
  });

  useEffect(() => {
    const fetchSchedule = async () => {
      setLoading(true);
      setError('');
      try {
        const response = await API.get(`/employee/schedule?week_start=${toYMD(weekStart)}`);
        setSchedules(response.data);
      } catch {
        setError('ไม่สามารถดึงตารางงานได้');
      } finally {
        setLoading(false);
      }
    };
    fetchSchedule();
  }, [weekStart]);

  const prevWeek = () => {
    const d = new Date(weekStart);
    d.setDate(d.getDate() - 7);
    setWeekStart(d);
  };

  const nextWeek = () => {
    const d = new Date(weekStart);
    d.setDate(d.getDate() + 7);
    setWeekStart(d);
  };

  const workingDays = {};
  const employeeMap = {};
  schedules.forEach((s) => {
    const emp = s.employee_id;
    if (!emp) return;
    const id = emp._id;
    const dateStr = toYMD(new Date(s.work_date));
    if (!workingDays[id]) workingDays[id] = new Set();
    workingDays[id].add(dateStr);
    employeeMap[id] = emp;
  });

  const employees = Object.values(employeeMap).sort((a, b) =>
    (b.is_supervisor ? 1 : 0) - (a.is_supervisor ? 1 : 0) ||
    a.first_name.localeCompare(b.first_name)
  );

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">ตารางงานประจำสัปดาห์</h1>

      <div className="flex items-center gap-4 mb-6">
        <button onClick={prevWeek} className="px-3 py-1 bg-gray-200 rounded hover:bg-gray-300 text-sm">
          &larr; สัปดาห์ก่อน
        </button>
        <span className="font-medium text-gray-700">
          {weekDays[0].toLocaleDateString('th-TH', { day: 'numeric', month: 'short', year: 'numeric' })}
          {' — '}
          {weekDays[6].toLocaleDateString('th-TH', { day: 'numeric', month: 'short', year: 'numeric' })}
        </span>
        <button onClick={nextWeek} className="px-3 py-1 bg-gray-200 rounded hover:bg-gray-300 text-sm">
          สัปดาห์ถัดไป &rarr;
        </button>
      </div>

      {error && <p className="text-red-500 mb-4">{error}</p>}
      {loading && <p className="text-gray-500">กำลังโหลด...</p>}

      {!loading && (
        <div className="bg-white rounded-lg shadow overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 border-b">
                <th className="text-left px-4 py-3 font-medium text-gray-700 w-40">พนักงาน</th>
                {weekDays.map((d, i) => (
                  <th key={i} className="px-3 py-3 text-center font-medium text-gray-700">
                    <div>{DAY_LABELS[i]}</div>
                    <div className="text-xs text-gray-400 font-normal">
                      {d.toLocaleDateString('th-TH', { day: 'numeric', month: 'short' })}
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {employees.length === 0 && (
                <tr>
                  <td colSpan={8} className="text-center text-gray-400 py-6">ไม่มีตารางงานสัปดาห์นี้</td>
                </tr>
              )}
              {employees.map((emp) => (
                <tr key={emp._id} className="border-b last:border-0 hover:bg-gray-50">
                  <td className="px-4 py-3">
                    <p className="font-medium">{emp.first_name} {emp.last_name}</p>
                    {emp.is_supervisor && (
                      <span className="text-xs bg-blue-100 text-blue-700 px-1.5 py-0.5 rounded-full">Supervisor</span>
                    )}
                  </td>
                  {weekDays.map((d, i) => {
                    const dateStr = toYMD(d);
                    const isWorking = workingDays[emp._id]?.has(dateStr);
                    return (
                      <td key={i} className="px-3 py-3 text-center">
                        {isWorking ? (
                          <span className="inline-block w-6 h-6 bg-green-500 rounded-full" title="เข้างาน" />
                        ) : (
                          <span className="inline-block w-6 h-6 bg-gray-200 rounded-full" title="ไม่ได้เข้างาน" />
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default ScheduleView;
