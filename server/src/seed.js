import dotenv from 'dotenv';
import { connectDB } from './config/db.js';
import Appointment from './models/Appointment.js';
import Service from './models/Service.js';
import User from './models/User.js';

dotenv.config();

const services = [
  {
    name: 'General Consultation',
    description: 'Book a simple consultation appointment with basic discussion and guidance.',
    duration: 30,
    price: 1500
  },
  {
    name: 'Dental Checkup',
    description: 'A routine dental visit for checkup, cleaning advice, and next-step recommendation.',
    duration: 45,
    price: 2500
  },
  {
    name: 'Physiotherapy Session',
    description: 'Book a physiotherapy session for pain, mobility, posture, or recovery support.',
    duration: 60,
    price: 3000
  },
  {
    name: 'Salon Appointment',
    description: 'Reserve a salon slot for haircut, styling, grooming, or beauty service.',
    duration: 40,
    price: 2000
  },
  {
    name: 'Business Advisory Call',
    description: 'Schedule a professional advisory call for service planning or business discussion.',
    duration: 30,
    price: 5000
  }
];

const today = new Date();
today.setHours(0, 0, 0, 0);

const tomorrow = new Date(today);
tomorrow.setDate(tomorrow.getDate() + 1);

const seed = async () => {
  try {
    await connectDB();

    await Appointment.deleteMany();
    await Service.deleteMany();
    await User.deleteMany();

    const createdServices = await Service.insertMany(services);

    const admin = await User.create({
      name: 'Admin User',
      email: 'admin@example.com',
      password: 'admin12345',
      role: 'admin'
    });

    const customer = await User.create({
      name: 'Demo Customer',
      email: 'customer@example.com',
      password: 'customer123',
      role: 'customer'
    });

    const customerTwo = await User.create({
      name: 'Sara Khan',
      email: 'sara@example.com',
      password: 'customer123',
      role: 'customer'
    });

    await Appointment.insertMany([
      {
        customer,
        service: createdServices[0]._id,
        appointmentDate: today,
        appointmentTime: '09:00',
        phone: '0300 1111111',
        notes: 'First visit, please call before my turn.',
        ticketNumber: 1,
        status: 'confirmed'
      },
      {
        customer: customerTwo,
        service: createdServices[1]._id,
        appointmentDate: today,
        appointmentTime: '10:00',
        phone: '0300 2222222',
        notes: 'Dental pain since yesterday.',
        ticketNumber: 2,
        status: 'pending'
      },
      {
        customer,
        service: createdServices[2]._id,
        appointmentDate: tomorrow,
        appointmentTime: '14:00',
        phone: '0300 1111111',
        notes: 'Shoulder pain follow-up.',
        ticketNumber: 1,
        status: 'pending'
      }
    ]);

    console.log('Seed data inserted successfully');
    console.log('Admin login: admin@example.com / admin12345');
    console.log('Customer login: customer@example.com / customer123');
    process.exit();
  } catch (error) {
    console.error(error);
    process.exit(1);
  }
};

seed();
