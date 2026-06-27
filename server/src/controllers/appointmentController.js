import Appointment from '../models/Appointment.js';
import Service from '../models/Service.js';

const ACTIVE_STATUSES = ['pending', 'confirmed', 'in-progress'];
const ALL_STATUSES = ['pending', 'confirmed', 'in-progress', 'completed', 'cancelled'];

const startOfDay = (dateValue) => {
  const date = new Date(dateValue);
  date.setHours(0, 0, 0, 0);
  return date;
};

const validateFutureDate = (appointmentDate) => {
  const appointmentDay = startOfDay(appointmentDate);
  const today = startOfDay(new Date());

  if (Number.isNaN(appointmentDay.getTime())) {
    return { error: 'Please select a valid appointment date' };
  }

  if (appointmentDay < today) {
    return { error: 'Appointment date cannot be in the past' };
  }

  return { appointmentDay };
};

const getNextTicketNumber = async (appointmentDate) => {
  const count = await Appointment.countDocuments({ appointmentDate });
  return count + 1;
};

const getQueueForDate = async (appointmentDate) => {
  return Appointment.find({
    appointmentDate,
    status: { $in: ACTIVE_STATUSES }
  })
    .populate('customer', 'name email')
    .populate('service', 'name duration price')
    .sort({ ticketNumber: 1, createdAt: 1 });
};

const buildQueueMap = async (appointments) => {
  const map = new Map();
  const uniqueDates = [...new Set(appointments.map((appointment) => startOfDay(appointment.appointmentDate).toISOString()))];

  for (const isoDate of uniqueDates) {
    const day = new Date(isoDate);
    const activeQueue = await getQueueForDate(day);

    activeQueue.forEach((appointment, index) => {
      const appointmentsAhead = activeQueue.slice(0, index);
      const estimatedWaitMinutes = appointmentsAhead.reduce((total, item) => total + Number(item.service?.duration || 30), 0);

      map.set(String(appointment._id), {
        queuePosition: index + 1,
        waitingAhead: index,
        estimatedWaitMinutes,
        peopleInQueue: activeQueue.length,
        isCurrentTurn: index === 0,
        currentTicketNumber: activeQueue[0]?.ticketNumber || null
      });
    });
  }

  return map;
};

const withQueueInfo = async (appointments) => {
  const queueMap = await buildQueueMap(appointments);

  return appointments.map((appointment) => {
    const appointmentObject = appointment.toObject ? appointment.toObject() : appointment;
    const queue = queueMap.get(String(appointment._id)) || {
      queuePosition: null,
      waitingAhead: 0,
      estimatedWaitMinutes: 0,
      peopleInQueue: 0,
      isCurrentTurn: false,
      currentTicketNumber: null
    };

    return { ...appointmentObject, queue };
  });
};

export const createAppointment = async (req, res) => {
  const { service, appointmentDate, appointmentTime, phone, notes } = req.body;

  if (!service || !appointmentDate || !appointmentTime || !phone) {
    return res.status(400).json({ message: 'Service, date, preferred time, and phone are required' });
  }

  const selectedService = await Service.findOne({ _id: service, isActive: true });
  if (!selectedService) {
    return res.status(404).json({ message: 'Selected service is not available' });
  }

  const { appointmentDay, error } = validateFutureDate(appointmentDate);
  if (error) return res.status(400).json({ message: error });

  const duplicateRequest = await Appointment.findOne({
    customer: req.user._id,
    service,
    appointmentDate: appointmentDay,
    status: { $in: ACTIVE_STATUSES }
  });

  if (duplicateRequest) {
    return res.status(409).json({ message: 'You already have an active request for this service on this date' });
  }

  const ticketNumber = await getNextTicketNumber(appointmentDay);

  const appointment = await Appointment.create({
    customer: req.user._id,
    service,
    appointmentDate: appointmentDay,
    appointmentTime,
    phone,
    notes,
    ticketNumber
  });

  const populated = await Appointment.findById(appointment._id)
    .populate('customer', 'name email')
    .populate('service', 'name duration price');

  const [result] = await withQueueInfo([populated]);
  res.status(201).json(result);
};

export const getMyAppointments = async (req, res) => {
  const appointments = await Appointment.find({ customer: req.user._id })
    .populate('service', 'name duration price')
    .sort({ appointmentDate: 1, ticketNumber: 1, createdAt: 1 });

  res.json(await withQueueInfo(appointments));
};

export const cancelAppointment = async (req, res) => {
  const appointment = await Appointment.findOne({ _id: req.params.id, customer: req.user._id });

  if (!appointment) {
    return res.status(404).json({ message: 'Appointment not found' });
  }

  if (['completed', 'in-progress'].includes(appointment.status)) {
    return res.status(400).json({ message: 'This appointment cannot be cancelled now' });
  }

  appointment.status = 'cancelled';
  const updated = await appointment.save();

  const populated = await Appointment.findById(updated._id)
    .populate('customer', 'name email')
    .populate('service', 'name duration price');

  const [result] = await withQueueInfo([populated]);
  res.json(result);
};

export const rescheduleAppointment = async (req, res) => {
  const { appointmentDate, appointmentTime } = req.body;

  if (!appointmentDate || !appointmentTime) {
    return res.status(400).json({ message: 'New date and preferred time are required' });
  }

  const appointment = await Appointment.findOne({ _id: req.params.id, customer: req.user._id });
  if (!appointment) {
    return res.status(404).json({ message: 'Appointment not found' });
  }

  if (['cancelled', 'completed', 'in-progress'].includes(appointment.status)) {
    return res.status(400).json({ message: 'This appointment cannot be rescheduled now' });
  }

  const { appointmentDay, error } = validateFutureDate(appointmentDate);
  if (error) return res.status(400).json({ message: error });

  const duplicateRequest = await Appointment.findOne({
    _id: { $ne: appointment._id },
    customer: req.user._id,
    service: appointment.service,
    appointmentDate: appointmentDay,
    status: { $in: ACTIVE_STATUSES }
  });

  if (duplicateRequest) {
    return res.status(409).json({ message: 'You already have an active request for this service on this date' });
  }

  appointment.appointmentDate = appointmentDay;
  appointment.appointmentTime = appointmentTime;
  appointment.ticketNumber = await getNextTicketNumber(appointmentDay);
  appointment.status = 'pending';

  const updated = await appointment.save();
  const populated = await Appointment.findById(updated._id)
    .populate('customer', 'name email')
    .populate('service', 'name duration price');

  const [result] = await withQueueInfo([populated]);
  res.json(result);
};

export const getAllAppointments = async (req, res) => {
  const filter = {};

  if (req.query.date) {
    const selectedDay = startOfDay(req.query.date);
    if (!Number.isNaN(selectedDay.getTime())) {
      filter.appointmentDate = selectedDay;
    }
  }

  if (req.query.status && ALL_STATUSES.includes(req.query.status)) {
    filter.status = req.query.status;
  }

  const appointments = await Appointment.find(filter)
    .populate('customer', 'name email')
    .populate('service', 'name duration price')
    .sort({ appointmentDate: 1, ticketNumber: 1, createdAt: 1 });

  res.json(await withQueueInfo(appointments));
};

export const updateAppointmentStatus = async (req, res) => {
  const { status, adminNotes } = req.body;

  if (!ALL_STATUSES.includes(status)) {
    return res.status(400).json({ message: 'Please select a valid appointment status' });
  }

  const appointment = await Appointment.findById(req.params.id);
  if (!appointment) {
    return res.status(404).json({ message: 'Appointment not found' });
  }

  appointment.status = status;
  if (typeof adminNotes === 'string') appointment.adminNotes = adminNotes;

  const updated = await appointment.save();
  const populated = await Appointment.findById(updated._id)
    .populate('customer', 'name email')
    .populate('service', 'name duration price');

  const [result] = await withQueueInfo([populated]);
  res.json(result);
};
