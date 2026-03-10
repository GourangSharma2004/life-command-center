// Utility functions will be implemented here
// This file will contain helper functions for date handling, calculations, etc.

export const formatDate = (date: Date): string => {
  return date.toISOString().split('T')[0];
};

export const getCurrentDate = (): string => {
  return formatDate(new Date());
};

export const calculateStreak = (_dates: string[]): number => {
  // TODO: Implement streak calculation logic
  return 0;
};

export default {
  formatDate,
  getCurrentDate,
  calculateStreak,
};
