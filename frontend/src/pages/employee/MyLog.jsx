import { useState, useEffect } from 'react';
import API from '../../api/axios';

function MyLog() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchLogs = async () => {
      try {
        const response = await API.get('/employee/logs');
        setLogs(response.data);
      } catch (err) {
        setError('ไม่สามารถดึง log ได้');
      } finally {
        setLoading(false);
      }
    };
    fetchLogs();
  }, []);

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-6">ประวัติการทำงานของฉัน</h1>

      {loading && <p className="text-gray-500">กำลังโหลด...</p>}
      {error && <p className="text-red-500">{error}</p>}

      {!loading && !error && logs.length === 0 && (
        <p className="text-gray-500">ไม่มีประวัติการทำงาน</p>
      )}

      <div className="flex flex-col gap-2">
        {logs.map((log) => (
          <div key={log._id} className="bg-white rounded-lg shadow p-4 text-sm">
            <div className="flex justify-between items-center">
              <span className="font-medium text-blue-600">{log.action}</span>
              <span className="text-gray-400">{new Date(log.createdAt).toLocaleString('th-TH')}</span>
            </div>
            {log.details && Object.keys(log.details).length > 0 && (
              <p className="text-gray-500 mt-1">{JSON.stringify(log.details)}</p>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

export default MyLog;
