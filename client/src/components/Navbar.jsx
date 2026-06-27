import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <header className="navbar">
      <Link to="/" className="brand">BookEase</Link>
      <nav>
        <NavLink to="/">Services</NavLink>
        {user?.role === 'customer' && <NavLink to="/client/dashboard">My Dashboard</NavLink>}
        {user?.role === 'admin' && <NavLink to="/admin/dashboard">Admin Dashboard</NavLink>}
        {!user ? (
          <>
            <NavLink to="/login">Login</NavLink>
            <NavLink to="/register" className="nav-button">Create Account</NavLink>
          </>
        ) : (
          <button onClick={handleLogout} className="link-button">Logout</button>
        )}
      </nav>
    </header>
  );
};

export default Navbar;
