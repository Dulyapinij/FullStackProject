const crypto = require('crypto');
const axios = require('axios');

const MAX_LENGTH = 64;

function validatePasswordLength(password, hasMFA = false) {
  const MIN_LENGTH = hasMFA ? 8 : 15;
  const MAX_LENGTH = 64;

  if (!password) {
    return { valid: false, message: "Password is required" };
  }
  if (password.length < MIN_LENGTH) {
    return { 
      valid: false, 
      message: `Password must be at least ${MIN_LENGTH} characters long${hasMFA ? ' (with MFA)' : ' (without MFA)'}.` 
    };
  }
  if (password.length > MAX_LENGTH) {
    return { 
      valid: false, 
      message: `Password cannot exceed ${MAX_LENGTH} characters.` 
    };
  }
    return { valid: true };
};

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
