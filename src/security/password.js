const bcrypt = require('bcrypt');
const rounds = Number(process.env.BCRYPT_ROUNDS || 10);

module.exports = {
  hash: (plain) => bcrypt.hash(plain, rounds),
  matches: (plain, hash) => {
    if (!plain || !hash) return Promise.resolve(false);
    return bcrypt.compare(plain, hash);
  },
};