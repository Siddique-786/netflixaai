import { useState, useEffect } from 'react';
import SplashScreen from './components/SplashScreen';
import LoginScreen from './components/LoginScreen';
import ProfileGate from './components/ProfileGate';
import Dashboard from './components/Dashboard';
import './index.css';

// App flow: splash → login → profile → dashboard
const PROFILE_KEY = 'netflix_ai_profile';
const AUTH_KEY = 'netflix_ai_auth';

export default function App() {
  const [phase, setPhase] = useState('splash'); // splash | login | profile | dashboard
  const [authUser, setAuthUser] = useState(null);
  const [profile, setProfile] = useState(null);

  // On mount: check stored auth/profile and skip phases accordingly
  useEffect(() => {
    const storedAuth = localStorage.getItem(AUTH_KEY);
    const storedProfile = localStorage.getItem(PROFILE_KEY);

    if (storedAuth && storedProfile) {
      try {
        setAuthUser(JSON.parse(storedAuth));
        setProfile(JSON.parse(storedProfile));
        // Still show splash on every load for the cinematic effect
      } catch {
        localStorage.removeItem(AUTH_KEY);
        localStorage.removeItem(PROFILE_KEY);
      }
    }
  }, []);

  const handleSplashDone = () => {
    const storedAuth = localStorage.getItem(AUTH_KEY);
    const storedProfile = localStorage.getItem(PROFILE_KEY);

    if (storedAuth && storedProfile) {
      setPhase('dashboard');
    } else if (storedAuth) {
      setPhase('profile');
    } else {
      setPhase('login');
    }
  };

  const handleLogin = (user) => {
    setAuthUser(user);
    setPhase('profile');
  };

  const handleSelectProfile = (selectedProfile) => {
    localStorage.setItem(PROFILE_KEY, JSON.stringify(selectedProfile));
    setProfile(selectedProfile);
    setPhase('dashboard');
  };

  const handleSignOut = () => {
    localStorage.removeItem(AUTH_KEY);
    localStorage.removeItem(PROFILE_KEY);
    setAuthUser(null);
    setProfile(null);
    setPhase('login');
  };

  return (
    <>
      {/* Splash always renders first */}
      {phase === 'splash' && <SplashScreen onFinish={handleSplashDone} />}

      {phase === 'login' && <LoginScreen onLogin={handleLogin} />}

      {phase === 'profile' && (
        <ProfileGate onSelectProfile={handleSelectProfile} />
      )}

      {phase === 'dashboard' && profile && (
        <Dashboard profile={profile} onSignOut={handleSignOut} />
      )}
    </>
  );
}
