import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import api from '../api/axios.js';
import Loading from '../components/Loading.jsx';

const timeSlots = ['09:00', '10:00', '11:00', '12:00', '14:00', '15:00', '16:00', '17:00'];

const BookAppointment = () => {
  const { serviceId } = useParams();
  const navigate = useNavigate();
  const [services, setServices] = useState([]);
  const [form, setForm] = useState({ appointmentDate: '', appointmentTime: '09:00', phone: '', notes: '' });
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const service = useMemo(() => services.find((item) => item._id === serviceId), [services, serviceId]);

  useEffect(() => {
    const loadServices = async () => {
      try {
        const { data } = await api.get('/services');
        setServices(data);
      } catch (err) {
        setError(err.response?.data?.message || 'Could not load service');
      } finally {
        setLoading(false);
      }
    };

    loadServices();
  }, []);

  const handleChange = (event) => {
    setForm({ ...form, [event.target.name]: event.target.value });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    setError('');
    setMessage('');

    try {
      const { data } = await api.post('/appointments', { ...form, service: serviceId });
      const waitText = data.queue?.estimatedWaitMinutes ? `Estimated wait: ${data.queue.estimatedWaitMinutes} minutes.` : 'You are near the front of the queue.';
      setMessage(`Appointment booked. Your ticket number is ${data.ticketNumber}. ${waitText}`);
      setTimeout(() => navigate('/client/dashboard', { state: { message: `Appointment booked successfully. Ticket #${data.ticketNumber}` } }), 1000);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not book appointment');
    } finally {
      setSubmitting(false);
    }
  };

  const minDate = new Date().toISOString().split('T')[0];

  if (loading) return <Loading />;
  if (!service) return <div className="alert error">Service not found. <Link to="/">Go back</Link></div>;

  return (
    <section className="split-layout">
      <div className="card detail-card">
        <p className="eyebrow">Selected service</p>
        <h1>{service.name}</h1>
        <p>{service.description}</p>
        <div className="meta-row">
          <span>{service.duration} minutes</span>
          <span>PKR {Number(service.price).toLocaleString()}</span>
        </div>

        <div className="booking-note">
          <h3>After booking</h3>
          <p>Your request will immediately appear in the admin dashboard. Your customer dashboard will show ticket number, waiting list position, and estimated time left before your turn.</p>
        </div>
      </div>

      <div className="card">
        <h2>Book Appointment</h2>
        {error && <div className="alert error">{error}</div>}
        {message && <div className="alert success">{message}</div>}
        <form onSubmit={handleSubmit}>
          <label>Date</label>
          <input name="appointmentDate" type="date" min={minDate} value={form.appointmentDate} onChange={handleChange} required />

          <label>Preferred Time</label>
          <select name="appointmentTime" value={form.appointmentTime} onChange={handleChange} required>
            {timeSlots.map((slot) => <option key={slot} value={slot}>{slot}</option>)}
          </select>

          <label>Phone</label>
          <input name="phone" value={form.phone} onChange={handleChange} placeholder="0300 0000000" required />

          <label>Notes</label>
          <textarea name="notes" rows="4" value={form.notes} onChange={handleChange} placeholder="Optional message for the admin" />

          <button className="button full" disabled={submitting}>{submitting ? 'Booking...' : 'Confirm Booking'}</button>
        </form>
      </div>
    </section>
  );
};

export default BookAppointment;
