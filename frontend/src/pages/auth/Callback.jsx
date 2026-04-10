import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { jwtDecode } from 'jwt-decode';

function Callback() {
  const navigate = useNavigate();

  useEffect(() => {
    // อ่าน token จาก hash fragment (#token=...) เพื่อไม่ให้รั่วไหลใน server/proxy logs
    const hash = new URLSearchParams(window.location.hash.slice(1));
    const token = hash.get('token');

    if (!token) {
      navigate('/');
      return;
    }

    const decoded = jwtDecode(token);
    const user = {
      id: decoded.user_id,
      email: decoded.email,
      role: decoded.role,
    };

    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(user));

    if (user.role === 'System Admin') navigate('/admin');
    else if (user.role === 'HR Officer') navigate('/hr');
    else navigate('/employee');
  }, []);

  return <p className="text-center mt-10">กำลังเข้าสู่ระบบ...</p>;
}

export default Callback;
