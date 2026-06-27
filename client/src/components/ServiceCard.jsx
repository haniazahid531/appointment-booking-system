import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

const ServiceCard = ({ service }) => {
  const { user } = useAuth();

  return (
    <article className="card service-card">
      <div>
        <p className="eyebrow">{service.duration} minutes</p>
        <h3>{service.name}</h3>
        <p>{service.description}</p>
      </div>
      <div className="card-footer">
        <strong>PKR {Number(service.price).toLocaleString()}</strong>
        {user?.role === 'admin' ? (
          <Link className="secondary-link" to="/admin/dashboard">View Requests</Link>
        ) : (
          <Link className="button" to={user ? `/book/${service._id}` : '/login'}>Book Now</Link>
        )}
      </div>
    </article>
  );
};

export default ServiceCard;
