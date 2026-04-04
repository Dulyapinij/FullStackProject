import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import API from '../../api/axios';

function Setup2FA() {
  const [qrCode, setQrCode] = useState('');
  const [code, setCode] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const location = useLocation();
  const tempToken = location.state?.tempToken;

  useEffect(() => {
    if (!tempToken) {
      navigate('/');
      return;
    }

    const fetchQR = async () => {
      try {
        const response = await API.post('/auth/2fa/setup', { tempToken });
        setQrCode(response.data.qrCode);
      } catch {
        setErrorMsg('ไม่สามารถสร้าง QR Code ได้');
      } finally {
        setLoading(false);
      }
    };

    fetchQR();
  }, []);

  const handleVerify = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    try {
      const response = await API.post('/auth/2fa/verify-setup', { tempToken, code });
      const { token, user } = response.data;

      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(user));

      if (user.role === 'System Admin') navigate('/admin');
      else if (user.role === 'HR Officer') navigate('/hr');
      else navigate('/employee');

    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'รหัสไม่ถูกต้อง');
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center">
      <div className="bg-white p-8 rounded-lg shadow-md w-96 text-center">
        <h2 className="text-2xl font-bold text-blue-600 mb-2">ตั้งค่า 2FA</h2>
        <p className="text-gray-500 text-sm mb-6">Scan QR Code ด้วย Google Authenticator แล้วกรอกรหัส 6 หลัก</p>

        {errorMsg && (
          <div className="bg-red-100 text-red-700 p-3 rounded mb-4 text-sm">
            {errorMsg}
          </div>
        )}

        {loading && <p className="text-gray-500">กำลังโหลด QR Code...</p>}

        {qrCode && (
          <img src={qrCode} alt="QR Code" className="mx-auto mb-6 w-48 h-48" />
        )}

        <form onSubmit={handleVerify}>
          <input
            type="text"
            maxLength={6}
            className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-center text-2xl tracking-widest mb-4"
            placeholder="000000"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            required
          />
          <button
            type="submit"
            className="w-full bg-blue-600 text-white font-bold py-2 px-4 rounded-lg hover:bg-blue-700"
          >
            ยืนยันและเข้าสู่ระบบ
          </button>
        </form>
      </div>
    </div>
  );
}

export default Setup2FA;
