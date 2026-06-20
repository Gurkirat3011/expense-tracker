const express = require('express');
const router  = express.Router();
const protect = require('../middleware/auth');
const { updateProfile, changePassword, deleteAccount, upload } = require('../controllers/profileController');
router.use(protect);
router.put('/',          upload.single('profileImage'), updateProfile);
router.put('/password',  changePassword);
router.delete('/',       deleteAccount);
module.exports = router;
