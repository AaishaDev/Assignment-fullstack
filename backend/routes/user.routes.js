const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/user.controller');

router.get('/', ctrl.getUserDetails);
router.get('/:id', ctrl.getUserDetailsById);
router.put('/:id/subscription', ctrl.updateUserSubscription);

module.exports = router;
