import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

const getDashboardPath = (role) => (role === 'admin' ? '/admin/dashboard' : '/client/dashboard');

const Login = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (event) => {
    setForm({ ...form, [event.target.name]: event.target.value });
  };

  const submitLogin = async (email, password) => {
    setError('');
    setLoading(true);

    try {
      const loggedInUser = await login(email, password);
      navigate(getDashboardPath(loggedInUser.role));
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    await submitLogin(form.email, form.password);
  };

  return (
    <section className="auth-card">
      <h1>Login</h1>
      <p>Login as a customer to book and track your turn, or login as admin to handle all client requests.</p>
      {error && <div className="alert error">{error}</div>}
      <form onSubmit={handleSubmit}>
        <label>Email</label>
        <input name="email" type="email" value={form.email} onChange={handleChange} required />
        <label>Password</label>
        <input name="password" type="password" value={form.password} onChange={handleChange} required />
        <button className="button full" disabled={loading}>{loading ? 'Logging in...' : 'Login'}</button>
      </form>

      <div className="demo-login-box">
        <p className="small-text"><strong>Demo Accounts</strong></p>
        <button className="secondary-button compact" onClick={() => submitLogin('customer@example.com', 'customer123')} disabled={loading}>
          Login as Customer
        </button>
        <button className="secondary-button compact" onClick={() => submitLogin('admin@example.com', 'admin12345')} disabled={loading}>
          Login as Admin
        </button>
      </div>

      <p className="small-text">No customer account? <Link to="/register">Create one</Link></p>
    </section>
  );
};

export default Login;
