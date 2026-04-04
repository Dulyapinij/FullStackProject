import { useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { jwtDecode } from 'jwt-decode';

function Callback() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  useEffect(() => {
    const token = searchParams.get('token');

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
