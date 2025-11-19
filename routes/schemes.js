const express = require('express');
const router = express.Router();
const multer = require('multer');

const upload = multer({ storage: multer.memoryStorage() });

const controller = require('../controllers/schemesController');
const validateObjectId = require('../middleware/validateObjectId');

router.get('/', controller.listSchemes);
router.post('/', upload.single('image'), controller.createScheme);

router.get('/:id', validateObjectId, controller.getScheme);
router.put('/:id', validateObjectId, upload.single('image'), controller.updateScheme);
router.delete('/:id', validateObjectId, controller.deleteScheme);

module.exports = router;
