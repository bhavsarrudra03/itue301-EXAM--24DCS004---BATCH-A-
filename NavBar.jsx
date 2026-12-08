import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function NavBar() {
  const { customer, token, role, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Link to={token ? (role === 'agent' ? '/agent' : '/my-parcels') : '/'} className="brand">
          <span className="brand-badge">SP</span>
          <span>SwiftParcel</span>
        </Link>

        <nav className="nav-links">
          {!token ? (
            <Link to="/" className="nav-link">
              Login / Register
            </Link>
          ) : (
            <>
              {role === 'customer' && (
                <>
                  <Link to="/book" className="nav-link">
                    Book Parcel
                  </Link>
                  <Link to="/my-parcels" className="nav-link">
                    My Parcels
                  </Link>
                </>
              )}
              {role === 'agent' && (
                <Link to="/agent" className="nav-link">
                  Agent Panel
                </Link>
              )}
              <div className="nav-user">
                <span className="user-pill">
                  {customer?.name || 'User'} ({role})
                </span>
                <button type="button" onClick={handleLogout} className="btn btn-outline btn-sm">
                  Logout
                </button>
              </div>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
