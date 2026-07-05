import React, { useState } from 'react';
import Login from './components/Login.jsx';
import Dashboard from './components/Dashboard.jsx';

export default function App() {
  const [user, setUser] = useState(null);

  const handleLogout = () => {
    localStorage.removeItem('shelfvue_token');
    setUser(null);
  };

  if (!user) {
    return (
      <div className="app-shell">
        <Login onLoggedIn={setUser} />
      </div>
    );
  }

  return <Dashboard user={user} onLogout={handleLogout} />;
}
