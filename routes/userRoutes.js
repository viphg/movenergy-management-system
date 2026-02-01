const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const auth = require('../middleware/auth');
const admin = require('../middleware/admin');

router.get('/profile', auth, userController.getProfile);
router.put('/profile', auth, userController.updateProfile);
router.put('/password', auth, userController.changePassword);
router.post('/vehicles', auth, userController.addVehicle);
router.delete('/vehicles/:vehicleId', auth, userController.deleteVehicle);
router.put('/vehicles/default', auth, userController.setDefaultVehicle);
router.get('/charging-history', auth, userController.getChargingHistory);
router.post('/recharge', auth, userController.rechargeBalance);

router.get('/stats', auth, admin, userController.getUserStats);
router.get('/', auth, admin, userController.getAllUsers);
router.get('/:id', auth, admin, userController.getUserById);
router.post('/', auth, admin, userController.createUser);
router.put('/:id', auth, admin, userController.updateUser);
router.delete('/:id', auth, admin, userController.deleteUser);
router.post('/:id/balance', auth, admin, userController.adjustBalance);
router.put('/:id/status', auth, admin, userController.toggleUserStatus);

module.exports = router;
