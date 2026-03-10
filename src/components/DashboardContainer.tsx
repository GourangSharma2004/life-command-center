import React from 'react';
import { motion } from 'framer-motion';
import { useAppStore } from '../store/useAppStore';
import TodayDashboard from '../modules/today/TodayDashboard';
import DocsDashboard from '../modules/docs/DocsDashboard';
import ReminderDashboard from '../modules/reminders/ReminderDashboard';
import MissionDashboard from '../modules/mission/MissionDashboard';
import ScheduleDashboard from '../modules/schedule/ScheduleDashboard';

const DashboardContainer: React.FC = () => {
  const { activeTab } = useAppStore();

  const dashboards: Record<string, React.ReactNode> = {
    today: <TodayDashboard />,
    schedule: <ScheduleDashboard />,
    docs: <DocsDashboard />,
    reminders: <ReminderDashboard />,
    mission: <MissionDashboard />,
  };

  return (
    <motion.div
      key={activeTab}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.3, ease: 'easeInOut' }}
      className="flex-1 overflow-y-auto"
    >
      {dashboards[activeTab]}
      <footer style={{
        textAlign: 'center',
        padding: '14px 0',
        borderTop: '1px solid rgba(255,255,255,0.05)',
      }}>
        <span style={{
          fontSize: '11px',
          fontWeight: 700,
          letterSpacing: '0.14em',
          textTransform: 'uppercase',
          background: 'linear-gradient(90deg, rgba(34,211,238,0.85), rgba(167,139,250,0.85), rgba(74,222,128,0.85))',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          filter: 'drop-shadow(0 0 8px rgba(34,211,238,0.3))',
        }}>
          Made by The Gourang Sharma
        </span>
      </footer>
    </motion.div>
  );
};

export default DashboardContainer;
