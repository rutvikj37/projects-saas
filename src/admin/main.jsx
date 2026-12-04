import React from 'react';
import { createRoot } from 'react-dom/client';
import AdminPanel from './AdminPanel.jsx';
import './admin.css';

/** Shows a message instead of a blank page if something in the panel crashes. */
class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, info) {
    console.error('Admin panel crashed:', error, info);
  }

  render() {
    if (!this.state.error) return this.props.children;
    return (
      <div className="lx-login">
        <div className="lx-login-card">
          <h1>Something went wrong</h1>
          <p>The admin panel hit an error. Reload to try again.</p>
          <div className="lx-error">{String(this.state.error?.message || this.state.error)}</div>
          <button type="button" className="lx-btn lx-btn-primary" onClick={() => window.location.reload()}>
            Reload
          </button>
          <button
            type="button"
            className="lx-btn lx-btn-ghost"
            onClick={() => {
              try {
                sessionStorage.removeItem('tx_admin_token');
              } catch {}
              window.location.reload();
            }}
          >
            Log out and reload
          </button>
        </div>
      </div>
    );
  }
}

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <ErrorBoundary>
      <AdminPanel />
    </ErrorBoundary>
  </React.StrictMode>
);
