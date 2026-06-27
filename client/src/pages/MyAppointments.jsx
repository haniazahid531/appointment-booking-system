import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import api from '../api/axios.js';
import Loading from '../components/Loading.jsx';
import { useAuth } from '../context/AuthContext.jsx';

const timeSlots = ['09:00', '10:00', '11:00', '12:00', '14:00', '15:00', '16:00', '17:00'];

const formatDate = (date) => new Date(date).toLocaleDateString(undefined, {
  year: 'numeric', month: 'short', day: 'numeric'
});

const getInputDate = (date) => new Date(date).toISOString().split('T')[0];
const activeStatuses = ['pending', 'confirmed', 'in-progress'];

const getTurnText = (appointment) => {
  if (appointment.status === 'cancelled') return 'This appointment was cancelled.';
  if (appointment.status === 'completed') return 'This appointment is completed.';
  if (appointment.queue?.isCurrentTurn) return 'It is your turn now. Please be ready.';
  if (appointment.queue?.waitingAhead > 0) return `${appointment.queue.waitingAhead} customer(s) ahead of you.`;
  return 'You are in the waiting list. Admin will update your status soon.';
};

const MyAppointments = () => {
  const { user } = useAuth();
  const location = useLocation();
  const [appointments, setAppointments] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [rescheduleForm, setRescheduleForm] = useState({ appointmentDate: '', appointmentTime: '09:00' });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(location.state?.message || '');

  const loadAppointments = async () => {
    try {
      const { data } = await api.get('/appointments/my');
      setAppointments(data);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not load appointments');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAppointments();
  }, []);

  const summary = useMemo(() => {
    const active = appointments.filter((appointment) => activeStatuses.includes(appointment.status)).length;
    const cancelled = appointments.filter((appointment) => appointment.status === 'cancelled').length;
    const completed = appointments.filter((appointment) => appointment.status === 'completed').length;
    const nextActive = appointments.find((appointment) => activeStatuses.includes(appointment.status));

    return {
      total: appointments.length,
      active,
      cancelled,
      completed,
      nextTicket: nextActive?.ticketNumber || '-',
      wait: nextActive?.queue?.estimatedWaitMinutes || 0
    };
  }, [appointments]);

  const cancelAppointment = async (id) => {
    setError('');
    setSuccess('');

    try {
      await api.patch(`/appointments/${id}/cancel`);
      setSuccess('Appointment cancelled successfully');
      loadAppointments();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not cancel appointment');
    }
  };

  const startReschedule = (appointment) => {
    setEditingId(appointment._id);
    setRescheduleForm({
      appointmentDate: getInputDate(appointment.appointmentDate),
      appointmentTime: appointment.appointmentTime
    });
  };

  const submitReschedule = async (event) => {
    event.preventDefault();
    setError('');
    setSuccess('');

    try {
      const { data } = await api.patch(`/appointments/${editingId}/reschedule`, rescheduleForm);
      setSuccess(`Appointment rescheduled. New ticket number is ${data.ticketNumber}`);
      setEditingId(null);
      loadAppointments();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not reschedule appointment');
    }
  };

  const canChange = (appointment) => ['pending', 'confirmed'].includes(appointment.status);
  const minDate = new Date().toISOString().split('T')[0];

  if (loading) return <Loading />;

  return (
    <section>
      <div className="page-heading">
        <div>
          <p className="eyebrow">Customer Dashboard · Welcome, {user?.name}</p>
          <h1>My Appointments</h1>
        </div>
        <Link className="button" to="/">Book New</Link>
      </div>

      {error && <div className="alert error">{error}</div>}
      {success && <div className="alert success">{success}</div>}

      <div className="stats-grid">
        <div className="stat-card"><span>Total Bookings</span><strong>{summary.total}</strong></div>
        <div className="stat-card"><span>Active Requests</span><strong>{summary.active}</strong></div>
        <div className="stat-card"><span>Next Ticket</span><strong>{summary.nextTicket}</strong></div>
        <div className="stat-card"><span>Estimated Wait</span><strong>{summary.wait}m</strong></div>
      </div>

      <div className="appointment-list">
        {appointments.map((appointment) => (
          <article className="appointment-card" key={appointment._id}>
            <div className="appointment-main">
              <div>
                <p className="eyebrow">Ticket #{appointment.ticketNumber} · {appointment.service?.duration} min · PKR {Number(appointment.service?.price || 0).toLocaleString()}</p>
                <h3>{appointment.service?.name}</h3>
                <p>{formatDate(appointment.appointmentDate)} · Preferred time {appointment.appointmentTime}</p>
                {appointment.notes && <p className="appointment-notes">Your note: {appointment.notes}</p>}
                {appointment.adminNotes && <p className="appointment-notes">Admin note: {appointment.adminNotes}</p>}
              </div>
              <span className={`status ${appointment.status}`}>{appointment.status}</span>
            </div>

            <div className="queue-panel">
              <div>
                <span>Queue Position</span>
                <strong>{appointment.queue?.queuePosition || '-'}</strong>
              </div>
              <div>
                <span>Waiting Ahead</span>
                <strong>{appointment.queue?.waitingAhead || 0}</strong>
              </div>
              <div>
                <span>Time Left</span>
                <strong>{appointment.queue?.estimatedWaitMinutes || 0} min</strong>
              </div>
              <div className="queue-message">
                <span>Status Message</span>
                <strong>{getTurnText(appointment)}</strong>
              </div>
            </div>

            {editingId === appointment._id ? (
              <form className="reschedule-form" onSubmit={submitReschedule}>
                <div>
                  <label>New Date</label>
                  <input
                    type="date"
                    min={minDate}
                    value={rescheduleForm.appointmentDate}
                    onChange={(event) => setRescheduleForm({ ...rescheduleForm, appointmentDate: event.target.value })}
                    required
                  />
                </div>
                <div>
                  <label>New Preferred Time</label>
                  <select
                    value={rescheduleForm.appointmentTime}
                    onChange={(event) => setRescheduleForm({ ...rescheduleForm, appointmentTime: event.target.value })}
                    required
                  >
                    {timeSlots.map((slot) => <option key={slot} value={slot}>{slot}</option>)}
                  </select>
                </div>
                <div className="form-actions">
                  <button className="small-button">Save</button>
                  <button type="button" className="secondary-button compact" onClick={() => setEditingId(null)}>Close</button>
                </div>
              </form>
            ) : (
              canChange(appointment) && (
                <div className="appointment-actions">
                  <button className="small-button" onClick={() => startReschedule(appointment)}>Reschedule</button>
                  <button className="danger-button" onClick={() => cancelAppointment(appointment._id)}>Cancel</button>
                </div>
              )
            )}
          </article>
        ))}

        {!appointments.length && (
          <div className="empty-box">
            <h2>No appointments yet</h2>
            <p>Choose a service and book your first appointment.</p>
            <Link className="button" to="/">Browse Services</Link>
          </div>
        )}
      </div>
    </section>
  );
};

export default MyAppointments;
