import { Response } from 'express';
import { Habit, Completion } from '../models';
import { AuthRequest } from '../middleware';
import { getHabitStats, getToday } from '../services';

export const getOverview = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const habits = await Habit.find({
      userId: req.userId,
      isActive: true,
    });

    const today = getToday();

    // Get today's completions
    const todayCompletions = await Completion.find({
      userId: req.userId,
      date: today,
    }).select('habitId');

    const completedHabitIds = new Set(
      todayCompletions.map((c) => c.habitId.toString())
    );

    // Calculate today's progress
    const todayProgress = {
      completed: completedHabitIds.size,
      total: habits.length,
      rate: habits.length > 0 ? completedHabitIds.size / habits.length : 0,
    };

    // Get all habits with stats for streak leaderboard
    const habitsWithStats = await Promise.all(
      habits.map(async (habit) => {
        const stats = await getHabitStats(habit._id.toString());
        return {
          habitId: habit._id,
          habitName: habit.name,
          color: habit.color,
          currentStreak: stats.currentStreak,
          completedToday: completedHabitIds.has(habit._id.toString()),
        };
      })
    );

    // Sort by streak descending
    habitsWithStats.sort((a, b) => b.currentStreak - a.currentStreak);

    // Find best streak
    const bestStreak = habitsWithStats.length > 0
      ? {
          habitId: habitsWithStats[0].habitId,
          habitName: habitsWithStats[0].habitName,
          streak: habitsWithStats[0].currentStreak,
        }
      : null;

    // Calculate week progress (last 7 days)
    const weekStart = new Date(today);
    weekStart.setUTCDate(weekStart.getUTCDate() - 6);

    const weekCompletions = await Completion.find({
      userId: req.userId,
      date: { $gte: weekStart, $lte: today },
    });

    // Count unique days with at least one completion
    const daysWithCompletions = new Set(
      weekCompletions.map((c) => c.date.toISOString().split('T')[0])
    );

    const weekProgress = {
      completedDays: daysWithCompletions.size,
      totalDays: 7,
      rate: daysWithCompletions.size / 7,
    };

    res.json({
      success: true,
      data: {
        totalHabits: habits.length,
        todayProgress,
        weekProgress,
        bestStreak,
        habits: habitsWithStats,
      },
    });
  } catch (error) {
    console.error('Get overview error:', error);
    res.status(500).json({
      success: false,
      error: { code: 'INTERNAL_ERROR', message: 'Failed to get overview' },
    });
  }
};

export const getTodayStatus = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const habits = await Habit.find({
      userId: req.userId,
      isActive: true,
    });

    const today = getToday();

    const completions = await Completion.find({
      userId: req.userId,
      date: today,
    });

    const completionMap = new Map(
      completions.map((c) => [c.habitId.toString(), c.createdAt])
    );

    const habitStatuses = await Promise.all(
      habits.map(async (habit) => {
        const stats = await getHabitStats(habit._id.toString());
        const completedAt = completionMap.get(habit._id.toString());
        return {
          habitId: habit._id,
          habitName: habit.name,
          description: habit.description,
          color: habit.color,
          completed: !!completedAt,
          completedAt: completedAt || null,
          currentStreak: stats.currentStreak,
        };
      })
    );

    const completed = habitStatuses.filter((h) => h.completed).length;

    res.json({
      success: true,
      data: {
        date: today.toISOString().split('T')[0],
        habits: habitStatuses,
        summary: {
          total: habits.length,
          completed,
          pending: habits.length - completed,
          completionRate: habits.length > 0 ? completed / habits.length : 0,
        },
      },
    });
  } catch (error) {
    console.error('Get today status error:', error);
    res.status(500).json({
      success: false,
      error: { code: 'INTERNAL_ERROR', message: 'Failed to get today status' },
    });
  }
};
