import { Routes, Route, Navigate, Link } from 'react-router-dom';
import LoginPage from './pages/LoginPage';
import OpdBillingPage from './pages/OpdBillingPage';
import IpdBillingPage from './pages/IpdBillingPage';
import PatientRecordsPage from './pages/PatientRecordsPage';

function App() {
  const isAuthenticated = Boolean(localStorage.getItem('hospital_token'));

  return (
    <div>
      {isAuthenticated && (
        <nav style={{ padding: 16, background: '#f2f2f2', display: 'flex', gap: 16 }}>
          <Link to="/opd">OPD Billing</Link>
          <Link to="/ipd">IPD Billing</Link>
          <Link to="/patients">Patients</Link>
          <button
            type="button"
            onClick={() => {
              localStorage.removeItem('hospital_token');
              window.location.href = '/login';
            }}
          >
            Sign Out
          </button>
        </nav>
      )}
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/opd" element={isAuthenticated ? <OpdBillingPage /> : <Navigate to="/login" />} />
        <Route path="/ipd" element={isAuthenticated ? <IpdBillingPage /> : <Navigate to="/login" />} />
        <Route path="/patients" element={isAuthenticated ? <PatientRecordsPage /> : <Navigate to="/login" />} />
        <Route path="*" element={<Navigate to={isAuthenticated ? '/opd' : '/login'} />} />
      </Routes>
    </div>
  );
}

export default App;
