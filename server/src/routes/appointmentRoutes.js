import express from 'express';
import {
  cancelAppointment,
  createAppointment,
  getAllAppointments,
  getMyAppointments,
  rescheduleAppointment,
  updateAppointmentStatus
} from '../controllers/appointmentController.js';
import { authorizeRoles, protect } from '../middleware/auth.js';

const router = express.Router();

router.post('/', protect, authorizeRoles('customer'), createAppointment);
router.get('/my', protect, authorizeRoles('customer'), getMyAppointments);
router.patch('/:id/cancel', protect, authorizeRoles('customer'), cancelAppointment);
router.patch('/:id/reschedule', protect, authorizeRoles('customer'), rescheduleAppointment);

router.get('/admin/all', protect, authorizeRoles('admin'), getAllAppointments);
router.patch('/admin/:id/status', protect, authorizeRoles('admin'), updateAppointmentStatus);

export default router;
