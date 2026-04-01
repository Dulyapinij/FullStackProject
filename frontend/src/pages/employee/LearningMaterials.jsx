import { useState, useEffect } from 'react';
import API from '../../api/axios';

function LearningMaterials() {
  const [materials, setMaterials] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchMaterials = async () => {
      try {
        const response = await API.get('/employee/learning-materials');
        setMaterials(response.data);
      } catch (err) {
        setError('ไม่สามารถดึงข้อมูลเอกสารได้');
      } finally {
        setLoading(false);
      }
    };
    fetchMaterials();
  }, []);

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-6">เอกสารการเรียนรู้</h1>

      {loading && <p className="text-gray-500">กำลังโหลด...</p>}
      {error && <p className="text-red-500">{error}</p>}

      {!loading && !error && materials.length === 0 && (
        <p className="text-gray-500">ไม่มีเอกสาร</p>
      )}

      <div className="flex flex-col gap-4">
        {materials.map((material) => (
          <div key={material._id} className="bg-white rounded-lg shadow p-4">
            <h2 className="text-lg font-semibold">{material.title}</h2>
            {material.description && (
              <p className="text-gray-600 mt-1">{material.description}</p>
            )}
            <p className="text-sm text-gray-400 mt-1">
              เพิ่มโดย: {material.created_by?.first_name} {material.created_by?.last_name}
            </p>
            <a
              href={material.document_url}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 inline-block bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 text-sm"
            >
              เปิดเอกสาร
            </a>
          </div>
        ))}
      </div>
    </div>
  );
}

export default LearningMaterials;
