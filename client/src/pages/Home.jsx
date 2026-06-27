import { useEffect, useMemo, useState } from 'react';
import api from '../api/axios.js';
import Loading from '../components/Loading.jsx';
import ServiceCard from '../components/ServiceCard.jsx';

const Home = () => {
  const [services, setServices] = useState([]);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadServices = async () => {
      try {
        const { data } = await api.get('/services');
        setServices(data);
      } catch (err) {
        setError(err.response?.data?.message || 'Could not load services');
      } finally {
        setLoading(false);
      }
    };

    loadServices();
  }, []);

  const filteredServices = useMemo(() => {
    const search = query.trim().toLowerCase();
    if (!search) return services;

    return services.filter((service) => (
      service.name.toLowerCase().includes(search) ||
      service.description.toLowerCase().includes(search)
    ));
  }, [query, services]);

  if (loading) return <Loading />;

  return (
    <section>
      <div className="hero">
        <p className="eyebrow">Connected Booking Portal</p>
        <h1>Book appointments and track your live queue position</h1>
        <p>
          Customers can book an appointment and see their ticket number, waiting list position, and estimated wait.
          Admin can see every client request, confirm appointments, start a turn, complete visits, or cancel requests.
        </p>
        <div className="hero-actions">
          <a className="button" href="#services">Book a Service</a>
          <a className="secondary-link" href="#how-it-works">How it works</a>
        </div>
      </div>

      <section id="how-it-works" className="steps-grid">
        <div className="step-card">
          <span>01</span>
          <h3>Customer Books</h3>
          <p>The customer creates an account, chooses a service, and submits an appointment request.</p>
        </div>
        <div className="step-card">
          <span>02</span>
          <h3>System Adds Queue</h3>
          <p>The booking receives a ticket number, queue position, and estimated waiting time.</p>
        </div>
        <div className="step-card">
          <span>03</span>
          <h3>Admin Handles Requests</h3>
          <p>Admin sees all client requests and updates status from pending to confirmed, in-progress, or completed.</p>
        </div>
      </section>

      {error && <div className="alert error">{error}</div>}

      <div id="services" className="section-heading">
        <div>
          <p className="eyebrow">Available Services</p>
          <h2>Choose what you want to book</h2>
        </div>
        <input
          className="search-input"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search services..."
        />
      </div>

      <div className="grid">
        {filteredServices.map((service) => (
          <ServiceCard key={service._id} service={service} />
        ))}
      </div>

      {!filteredServices.length && !error && <p className="empty-state">No matching services found.</p>}
    </section>
  );
};

export default Home;
