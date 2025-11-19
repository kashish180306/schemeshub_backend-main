const express = require('express');
const router = express.Router();

const schemes = require('./schemes');

router.use('/schemes', schemes);

module.exports = router;
