import { useState } from 'react';
import API from '../api/axios';
import { useNavigate, useSearchParams } from 'react-router-dom';

function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [step, setStep] = useState('login'); // 'login' | 'otp'
  const [tempToken, setTempToken] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const githubError = searchParams.get('error');

  const handleLogin = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    try {
      const response = await API.post('/auth/login', { email, password });
      const data = response.data;

      if (data.require2FASetup) {
        setTempToken(data.tempToken);
        navigate('/2fa/setup', { state: { tempToken: data.tempToken } });
        return;
      }

      if (data.require2FA) {
        setTempToken(data.tempToken);
        setStep('otp');
        return;
      }

      const { token, user } = data;
      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(user));

      if (user.role === 'System Admin') navigate('/admin');
      else if (user.role === 'HR Officer') navigate('/hr');
      else navigate('/employee');

    } catch (error) {
      if (error.response?.status === 429) {
        setErrorMsg('คุณ login ผิดพลาดเกินกำหนด กรุณารอ 15 นาทีแล้วลองใหม่');
      } else {
        setErrorMsg(error.response?.data?.message || 'เกิดข้อผิดพลาดในการเข้าสู่ระบบ');
      }
    }
  };

  const handleVerifyOTP = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    try {
      const response = await API.post('/auth/2fa/login', { tempToken, code: otpCode });
      const { token, user } = response.data;

      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(user));

      if (user.role === 'System Admin') navigate('/admin');
      else if (user.role === 'HR Officer') navigate('/hr');
      else navigate('/employee');

    } catch (error) {
      setErrorMsg(error.response?.data?.message || 'รหัสไม่ถูกต้อง');
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center">
      <div className="bg-white p-8 rounded-lg shadow-md w-96">
        <h2 className="text-2xl font-bold text-center mb-6 text-blue-600">Company System</h2>

        {(errorMsg || githubError) && (
          <div className="bg-red-100 text-red-700 p-3 rounded mb-4 text-sm text-center">
            {errorMsg || 'เข้าสู่ระบบด้วย GitHub ไม่สำเร็จ กรุณาลองใหม่หรือใช้ email/password แทน'}
          </div>
        )}

        {step === 'otp' ? (
          <form onSubmit={handleVerifyOTP}>
            <p className="text-gray-600 text-sm mb-4 text-center">กรอกรหัส 6 หลักจาก Google Authenticator</p>
            <div className="mb-4">
              <input
                type="text"
                maxLength={6}
                className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-center text-2xl tracking-widest"
                placeholder="000000"
                value={otpCode}
                onChange={(e) => setOtpCode(e.target.value)}
                required
              />
            </div>
            <button type="submit" className="w-full bg-blue-600 text-white font-bold py-2 px-4 rounded-lg hover:bg-blue-700">
              ยืนยัน
            </button>
          </form>
        ) : (
          <>
            <form onSubmit={handleLogin}>
              <div className="mb-4">
                <label className="block text-gray-700 mb-2">Email</label>
                <input
                  type="email"
                  className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="admin@system.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>

              <div className="mb-6">
                <label className="block text-gray-700 mb-2">Password</label>
                <input
                  type="password"
                  className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>

              <button
                type="submit"
                className="w-full bg-blue-600 text-white font-bold py-2 px-4 rounded-lg hover:bg-blue-700 transition duration-200"
              >
                Login
              </button>
            </form>

            <div className="mt-4">
              <a
                href="http://localhost:4001/api/auth/github"
                className="w-full flex items-center justify-center bg-gray-900 text-white font-bold py-2 px-4 rounded-lg hover:bg-gray-700 transition duration-200"
              >
                Login with GitHub
              </a>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default Login;
