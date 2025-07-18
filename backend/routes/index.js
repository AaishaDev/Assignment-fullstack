const express = require('express');
const router = express.Router();

router.use('/users', require('./user.routes'));
router.use('/plans', require('./plan.routes'));
router.use('/billing', require('./billing.routes'));
router.use('/dashboard', require('./dashboard.routes'));

module.exports = router;
