import { useState } from 'react';
import zxcvbn from 'zxcvbn';

const STRENGTH_COLORS = ['bg-red-500', 'bg-orange-500', 'bg-yellow-500', 'bg-blue-500', 'bg-green-500'];
const STRENGTH_LABELS = ['อ่อนมาก', 'อ่อน', 'พอใช้', 'แข็งแรง', 'แข็งแรงมาก'];

function PasswordInput({ register, errors, watch, mfaEnabled = false }) {
  const [strength, setStrength] = useState(0);
  const passwordValue = watch('password');

  const requiredMinLength = mfaEnabled ? 8 : 15;

  const { onChange, ...rest } = register('password', {
    required: 'กรุณากรอก Password',
    minLength: { 
      value: requiredMinLength, 
      message: `Password ต้องมีอย่างน้อย ${requiredMinLength} ตัวอักษร ${mfaEnabled ? '(มี MFA)' : '(ไม่มี MFA)'}` 
    },
    maxLength: { value: 64, message: 'Password ต้องไม่เกิน 64 ตัวอักษร' },
  });

  return (
    <div>
      <label className="block text-gray-700 mb-1">Password</label>
      <input
        type="password"
        {...rest}
        onChange={(e) => {
          onChange(e);
          setStrength(zxcvbn(e.target.value).score);
        }}
        className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
      />
      
      {passwordValue && (
        <div className="mt-2">
          <div className="flex gap-1">
            {[0, 1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className={`h-1 flex-1 rounded ${i <= strength ? STRENGTH_COLORS[strength] : 'bg-gray-200'}`}
              />
            ))}
          </div>
          <p className="text-xs mt-1 text-gray-500">{STRENGTH_LABELS[strength]}</p>
        </div>
      )}
      {errors.password && <p className="text-red-500 text-sm mt-1">{errors.password.message}</p>}
    </div>
  );
}

export default PasswordInput;
