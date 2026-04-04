const crypto = require('crypto');
const axios = require('axios');

const MIN_LENGTH = 8;
const MAX_LENGTH = 64;

function validatePasswordLength(password) {
  if (password.length < MIN_LENGTH) {
    return {
      valid: false,
      message: `รหัสผ่านต้องมีอย่างน้อย ${MIN_LENGTH} ตัวอักษร`,
    };
  }

  if (password.length > MAX_LENGTH) {
    return {
      valid: false,
      message: `รหัสผ่านต้องไม่เกิน ${MAX_LENGTH} ตัวอักษร`,
    };
  }

  return { valid: true };
}

async function checkPwnedPassword(password) {
  const hash = crypto.createHash('sha1').update(password).digest('hex').toUpperCase();
  const prefix = hash.slice(0, 5);
  const suffix = hash.slice(5);

  const response = await axios.get(`https://api.pwnedpasswords.com/range/${prefix}`);
  const found = response.data.split('\r\n').some((line) => line.startsWith(suffix));

  if (found) {
    return { safe: false, message: 'รหัสผ่านนี้เคยถูก leak กรุณาเปลี่ยนใหม่' };
  }
  return { safe: true };
}

module.exports = { validatePasswordLength, checkPwnedPassword };
