const authService = require('../services/auth.service');
const { validateRegister, validateLogin } = require('../validators/auth.validator');

module.exports = {
  async register(req, res, next) {
    try {
      const errors = validateRegister(req.body);
      if (errors.length > 0) {
        const err = new Error(errors.join(', '));
        err.status = 400;
        err.code = 'VALIDATION_ERROR';
        throw err;
      }
      const user = await authService.register(req.body);
      res.status(201).json({ user });
    } catch (err) {
      next(err);
    }
  },

  async login(req, res, next) {
    try {
      const errors = validateLogin(req.body);
      if (errors.length > 0) {
        const err = new Error(errors.join(', '));
        err.status = 400;
        err.code = 'VALIDATION_ERROR';
        throw err;
      }
      const result = await authService.login(req.body.school_id, req.body.password);
      res.status(200).json(result);
    } catch (err) {
      next(err);
    }
  },

  async me(req, res, next) {
    try {
      const user = await authService.me(req.user.sub);
      res.status(200).json({ user });
    } catch (err) {
      next(err);
    }
  },
};