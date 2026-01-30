import { Response } from 'express';
import { validationResult } from 'express-validator';
import { Habit, Completion } from '../models';
import { AuthRequest } from '../middleware';
import { getHabitStats, normalizeDate, getToday } from '../services';

export const createHabit = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      res.status(400).json({
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Validation failed',
          details: errors.array(),
        },
      });
      return;
    }

    const { name, description, color } = req.body;

    const habit = await Habit.create({
      userId: req.userId,
      name,
      description,
      color,
    });

    res.status(201).json({
      success: true,
      data: {
        id: habit._id,
        name: habit.name,
        description: habit.description,
        color: habit.color,
        isActive: habit.isActive,
        createdAt: habit.createdAt,
      },
    });
  } catch (error) {
    console.error('Create habit error:', error);
    res.status(500).json({
      success: false,
      error: { code: 'INTERNAL_ERROR', message: 'Failed to create habit' },
    });
  }
};

export const getHabits = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const habits = await Habit.find({
      userId: req.userId,
      isActive: true,
    }).sort({ createdAt: -1 });

    // Get stats for each habit
    const habitsWithStats = await Promise.all(
      habits.map(async (habit) => {
        const stats = await getHabitStats(habit._id.toString());
        return {
          id: habit._id,
          name: habit.name,
          description: habit.description,
          color: habit.color,
          isActive: habit.isActive,
          createdAt: habit.createdAt,
          stats,
        };
      })
    );

    res.json({
      success: true,
      data: habitsWithStats,
      count: habitsWithStats.length,
    });
  } catch (error) {
    console.error('Get habits error:', error);
    res.status(500).json({
      success: false,
      error: { code: 'INTERNAL_ERROR', message: 'Failed to get habits' },
    });
  }
};

export const getHabit = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const habit = await Habit.findOne({
      _id: req.params.id,
      userId: req.userId,
    });

    if (!habit) {
      res.status(404).json({
        success: false,
        error: { code: 'NOT_FOUND', message: 'Habit not found' },
      });
      return;
    }

    const stats = await getHabitStats(habit._id.toString());

    // Get last 7 days of completions
    const today = getToday();
    const sevenDaysAgo = new Date(today);
    sevenDaysAgo.setUTCDate(sevenDaysAgo.getUTCDate() - 6);

    const completions = await Completion.find({
      habitId: habit._id,
      date: { $gte: sevenDaysAgo, $lte: today },
    }).select('date');

    const completionDates = new Set(
      completions.map((c) => c.date.toISOString().split('T')[0])
    );

    const recentCompletions = [];
    for (let i = 0; i < 7; i++) {
      const date = new Date(today);
      date.setUTCDate(date.getUTCDate() - i);
      const dateStr = date.toISOString().split('T')[0];
      recentCompletions.push({
        date: dateStr,
        completed: completionDates.has(dateStr),
      });
    }

    res.json({
      success: true,
      data: {
        id: habit._id,
        name: habit.name,
        description: habit.description,
        color: habit.color,
        isActive: habit.isActive,
        createdAt: habit.createdAt,
        stats: {
          ...stats,
          recentCompletions: recentCompletions.reverse(),
        },
      },
    });
  } catch (error) {
    console.error('Get habit error:', error);
    res.status(500).json({
      success: false,
      error: { code: 'INTERNAL_ERROR', message: 'Failed to get habit' },
    });
  }
};

export const deleteHabit = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const habit = await Habit.findOneAndUpdate(
      { _id: req.params.id, userId: req.userId },
      { isActive: false },
      { new: true }
    );

    if (!habit) {
      res.status(404).json({
        success: false,
        error: { code: 'NOT_FOUND', message: 'Habit not found' },
      });
      return;
    }

    res.json({
      success: true,
      message: 'Habit deleted successfully',
    });
  } catch (error) {
    console.error('Delete habit error:', error);
    res.status(500).json({
      success: false,
      error: { code: 'INTERNAL_ERROR', message: 'Failed to delete habit' },
    });
  }
};

export const completeHabit = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const habit = await Habit.findOne({
      _id: req.params.id,
      userId: req.userId,
      isActive: true,
    });

    if (!habit) {
      res.status(404).json({
        success: false,
        error: { code: 'NOT_FOUND', message: 'Habit not found' },
      });
      return;
    }

    const date = req.body.date ? normalizeDate(new Date(req.body.date)) : getToday();

    // Check if already completed
    const existing = await Completion.findOne({
      habitId: habit._id,
      date,
    });

    if (existing) {
      res.status(409).json({
        success: false,
        error: { code: 'DUPLICATE_ENTRY', message: 'Habit already completed for this date' },
      });
      return;
    }

    const completion = await Completion.create({
      habitId: habit._id,
      userId: req.userId,
      date,
    });

    res.status(201).json({
      success: true,
      data: {
        id: completion._id,
        habitId: completion.habitId,
        date: completion.date,
        createdAt: completion.createdAt,
      },
      message: 'Habit marked as complete',
    });
  } catch (error) {
    console.error('Complete habit error:', error);
    res.status(500).json({
      success: false,
      error: { code: 'INTERNAL_ERROR', message: 'Failed to complete habit' },
    });
  }
};

export const uncompleteHabit = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const habit = await Habit.findOne({
      _id: req.params.id,
      userId: req.userId,
    });

    if (!habit) {
      res.status(404).json({
        success: false,
        error: { code: 'NOT_FOUND', message: 'Habit not found' },
      });
      return;
    }

    const date = req.query.date
      ? normalizeDate(new Date(req.query.date as string))
      : getToday();

    const result = await Completion.findOneAndDelete({
      habitId: habit._id,
      date,
    });

    if (!result) {
      res.status(404).json({
        success: false,
        error: { code: 'NOT_FOUND', message: 'Completion not found for this date' },
      });
      return;
    }

    res.json({
      success: true,
      message: 'Completion removed',
    });
  } catch (error) {
    console.error('Uncomplete habit error:', error);
    res.status(500).json({
      success: false,
      error: { code: 'INTERNAL_ERROR', message: 'Failed to uncomplete habit' },
    });
  }
};
