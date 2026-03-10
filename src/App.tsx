import { useState, useEffect } from 'react';
import Navigation from './components/Navigation';
import DashboardContainer from './components/DashboardContainer';
import { ReminderAlert } from './components/ReminderAlert';
import { ReminderNotifications } from './components/ReminderNotifications';
import { BackgroundAmbient } from './components/BackgroundAmbient';
import Onboarding from './components/Onboarding';
import { useProfileStore } from './store/useProfileStore';
import './index.css';

function App() {
  const { name } = useProfileStore();
  const [showOnboarding, setShowOnboarding] = useState(false);

  // Only show onboarding after store has rehydrated
  useEffect(() => {
    if (!name) setShowOnboarding(true);
  }, []);

  return (
    <div style={{ minHeight: '100vh', position: 'relative' }}>
      <BackgroundAmbient />
      {showOnboarding && !name ? (
        <Onboarding onComplete={() => setShowOnboarding(false)} />
      ) : (
        <div style={{ position: 'relative', zIndex: 1 }}>
          <Navigation />
          <DashboardContainer />
        </div>
      )}
      <ReminderAlert />
      <ReminderNotifications />
    </div>
  );
}

export default App;
