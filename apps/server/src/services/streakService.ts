import { Completion } from '../models';
import mongoose from 'mongoose';

// Normalize date to midnight UTC
export const normalizeDate = (date: Date): Date => {
  const d = new Date(date);
  d.setUTCHours(0, 0, 0, 0);
  return d;
};

// Get today's date normalized to midnight UTC
export const getToday = (): Date => {
  return normalizeDate(new Date());
};

// Calculate current streak for a habit
export const calculateStreak = async (habitId: string): Promise<number> => {
  const completions = await Completion.find({ habitId })
    .sort({ date: -1 })
    .select('date')
    .lean();

  if (completions.length === 0) return 0;

  let streak = 0;
  const today = getToday();
  let expectedDate = new Date(today);

  // Check if completed today
  const todayStr = today.toISOString().split('T')[0];
  const firstCompletionStr = new Date(completions[0].date).toISOString().split('T')[0];

  // If not completed today, check if completed yesterday
  if (todayStr !== firstCompletionStr) {
    expectedDate.setUTCDate(expectedDate.getUTCDate() - 1);
    const yesterdayStr = expectedDate.toISOString().split('T')[0];
    if (yesterdayStr !== firstCompletionStr) {
      return 0; // Streak broken
    }
  }

  for (const completion of completions) {
    const completionDate = new Date(completion.date).toISOString().split('T')[0];
    const expectedStr = expectedDate.toISOString().split('T')[0];

    if (completionDate === expectedStr) {
      streak++;
      expectedDate.setUTCDate(expectedDate.getUTCDate() - 1);
    } else if (completionDate < expectedStr) {
      break; // Gap found, streak ends
    }
  }

  return streak;
};

// Calculate longest streak for a habit
export const calculateLongestStreak = async (habitId: string): Promise<number> => {
  const completions = await Completion.find({ habitId })
    .sort({ date: 1 })
    .select('date')
    .lean();

  if (completions.length === 0) return 0;

  let longestStreak = 1;
  let currentStreak = 1;

  for (let i = 1; i < completions.length; i++) {
    const prevDate = new Date(completions[i - 1].date);
    const currDate = new Date(completions[i].date);

    // Calculate difference in days
    const diffTime = currDate.getTime() - prevDate.getTime();
    const diffDays = Math.round(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays === 1) {
      currentStreak++;
      longestStreak = Math.max(longestStreak, currentStreak);
    } else {
      currentStreak = 1;
    }
  }

  return longestStreak;
};

// Check if habit is completed for a specific date
export const isCompletedForDate = async (
  habitId: string,
  date: Date
): Promise<boolean> => {
  const normalizedDate = normalizeDate(date);
  const completion = await Completion.findOne({
    habitId,
    date: normalizedDate,
  });
  return !!completion;
};

// Get habit stats
export const getHabitStats = async (habitId: string) => {
  const [currentStreak, longestStreak, totalCompletions, completedToday] = await Promise.all([
    calculateStreak(habitId),
    calculateLongestStreak(habitId),
    Completion.countDocuments({ habitId }),
    isCompletedForDate(habitId, new Date()),
  ]);

  return {
    currentStreak,
    longestStreak,
    totalCompletions,
    completedToday,
  };
};
