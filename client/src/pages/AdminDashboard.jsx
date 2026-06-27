import { useEffect, useMemo, useState } from 'react';
import api from '../api/axios.js';
import Loading from '../components/Loading.jsx';
import { useAuth } from '../context/AuthContext.jsx';

const statuses = ['pending', 'confirmed', 'in-progress', 'completed', 'cancelled'];
const activeStatuses = ['pending', 'confirmed', 'in-progress'];

const formatDate = (date) => new Date(date).toLocaleDateString(undefined, {
  year: 'numeric', month: 'short', day: 'numeric'
});

const AdminDashboard = () => {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState([]);
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('');
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const loadAppointments = async () => {
    setLoading(true);
    setError('');

    try {
      const params = new URLSearchParams();
      if (selectedDate) params.set('date', selectedDate);
      if (selectedStatus) params.set('status', selectedStatus);

      const { data } = await api.get(`/appointments/admin/all?${params.toString()}`);
      setAppointments(data);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not load admin appointments');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAppointments();
  }, [selectedDate, selectedStatus]);

  const summary = useMemo(() => {
    const active = appointments.filter((appointment) => activeStatuses.includes(appointment.status)).length;
    const pending = appointments.filter((appointment) => appointment.status === 'pending').length;
    const completed = appointments.filter((appointment) => appointment.status === 'completed').length;
    const current = appointments.find((appointment) => appointment.queue?.isCurrentTurn && activeStatuses.includes(appointment.status));

    return {
      total: appointments.length,
      active,
      pending,
      completed,
      currentTicket: current?.ticketNumber || '-'
    };
  }, [appointments]);

  const updateStatus = async (appointmentId, status) => {
    setUpdatingId(appointmentId);
    setError('');
    setSuccess('');

    try {
      await api.patch(`/appointments/admin/${appointmentId}/status`, { status });
      setSuccess(`Appointment marked as ${status}`);
      loadAppointments();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not update appointment');
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <section>
      <div className="page-heading">
        <div>
          <p className="eyebrow">Admin Dashboard · {user?.name}</p>
          <h1>Client Appointment Requests</h1>
        </div>
      </div>

      {error && <div className="alert error">{error}</div>}
      {success && <div className="alert success">{success}</div>}

      <div className="stats-grid">
        <div className="stat-card"><span>Total Requests</span><strong>{summary.total}</strong></div>
        <div className="stat-card"><span>Active Queue</span><strong>{summary.active}</strong></div>
        <div className="stat-card"><span>Pending</span><strong>{summary.pending}</strong></div>
        <div className="stat-card"><span>Current Ticket</span><strong>{summary.currentTicket}</strong></div>
      </div>

      <div className="filter-card">
        <div>
          <label>Filter by date</label>
          <input type="date" value={selectedDate} onChange={(event) => setSelectedDate(event.target.value)} />
        </div>
        <div>
          <label>Filter by status</label>
          <select value={selectedStatus} onChange={(event) => setSelectedStatus(event.target.value)}>
            <option value="">All statuses</option>
            {statuses.map((status) => <option key={status} value={status}>{status}</option>)}
          </select>
        </div>
        <button className="secondary-button compact" onClick={() => { setSelectedDate(''); setSelectedStatus(''); }}>Clear Filters</button>
      </div>

      {loading ? <Loading /> : (
        <div className="appointment-list">
          {appointments.map((appointment) => (
            <article className="appointment-card" key={appointment._id}>
              <div className="appointment-main">
                <div>
                  <p className="eyebrow">Ticket #{appointment.ticketNumber} · Queue {appointment.queue?.queuePosition || '-'}</p>
                  <h3>{appointment.customer?.name}</h3>
                  <p>{appointment.customer?.email} · {appointment.phone}</p>
                  <p>{appointment.service?.name} · {formatDate(appointment.appointmentDate)} · Preferred {appointment.appointmentTime}</p>
                  {appointment.notes && <p className="appointment-notes">Client note: {appointment.notes}</p>}
                </div>
                <span className={`status ${appointment.status}`}>{appointment.status}</span>
              </div>

              <div className="queue-panel admin-queue">
                <div>
                  <span>Waiting Ahead</span>
                  <strong>{appointment.queue?.waitingAhead || 0}</strong>
                </div>
                <div>
                  <span>Estimated Wait</span>
                  <strong>{appointment.queue?.estimatedWaitMinutes || 0} min</strong>
                </div>
                <div>
                  <span>People in Queue</span>
                  <strong>{appointment.queue?.peopleInQueue || 0}</strong>
                </div>
                <div className="queue-message">
                  <span>Admin Action</span>
                  <select
                    value={appointment.status}
                    disabled={updatingId === appointment._id}
                    onChange={(event) => updateStatus(appointment._id, event.target.value)}
                  >
                    {statuses.map((status) => <option key={status} value={status}>{status}</option>)}
                  </select>
                </div>
              </div>
            </article>
          ))}

          {!appointments.length && (
            <div className="empty-box">
              <h2>No appointment requests found</h2>
              <p>New customer bookings will appear here automatically.</p>
            </div>
          )}
        </div>
      )}
    </section>
  );
};

export default AdminDashboard;
