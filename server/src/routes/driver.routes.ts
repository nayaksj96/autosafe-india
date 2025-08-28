import express from 'express';
import { getAllDrivers, getDriverById, updateDriver, deleteDriver } from '../controllers/driver.controller';
import { protect, admin } from '../middleware/auth.middleware';

const router = express.Router();

router.route('/')
    .get(protect, admin, getAllDrivers);

router.route('/:id')
    .get(getDriverById) // Publicly accessible for QR scan
    .put(protect, admin, updateDriver)
    .delete(protect, admin, deleteDriver);

export default router;
