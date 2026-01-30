import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  RefreshControl,
  Alert,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { ProgressBar } from '../../components/progress';
import { StreakBadge } from '../../components/habits';
import { Loading } from '../../components/common';
import { habitService } from '../../services';
import { OverviewStats } from '../../types';
import { colors, sizes } from '../../constants';

export const ProgressScreen: React.FC = () => {
  const [stats, setStats] = useState<OverviewStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const fetchStats = async (showRefresh = false) => {
    try {
      if (showRefresh) setIsRefreshing(true);
      else setIsLoading(true);

      const data = await habitService.getOverview();
      setStats(data);
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to load progress');
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      fetchStats();
    }, [])
  );

  if (isLoading) {
    return <Loading fullScreen message="Loading progress..." />;
  }

  if (!stats) {
    return null;
  }

  const getRankEmoji = (index: number) => {
    switch (index) {
      case 0:
        return '🏆';
      case 1:
        return '🥈';
      case 2:
        return '🥉';
      default:
        return '';
    }
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      refreshControl={
        <RefreshControl
          refreshing={isRefreshing}
          onRefresh={() => fetchStats(true)}
          colors={[colors.primary]}
        />
      }
    >
      <View style={styles.summaryCard}>
        <Text style={styles.cardTitle}>Today's Progress</Text>
        <Text style={styles.summaryText}>
          {stats.todayProgress.completed}/{stats.todayProgress.total} habits completed
        </Text>
        <ProgressBar
          progress={stats.todayProgress.rate}
          showPercentage
          height={12}
        />
      </View>

      <View style={styles.summaryCard}>
        <Text style={styles.cardTitle}>This Week</Text>
        <Text style={styles.summaryText}>
          {stats.weekProgress.completedDays}/7 days with activity
        </Text>
        <ProgressBar
          progress={stats.weekProgress.rate}
          showPercentage
          height={12}
          color={colors.secondary}
        />
      </View>

      {stats.bestStreak && (
        <View style={styles.bestStreakCard}>
          <Text style={styles.bestStreakLabel}>Best Current Streak</Text>
          <View style={styles.bestStreakContent}>
            <Text style={styles.bestStreakHabit}>{stats.bestStreak.habitName}</Text>
            <StreakBadge count={stats.bestStreak.streak} size="large" />
          </View>
        </View>
      )}

      <View style={styles.leaderboardCard}>
        <Text style={styles.cardTitle}>Streak Leaderboard</Text>
        {stats.habits.length === 0 ? (
          <Text style={styles.emptyText}>No habits yet</Text>
        ) : (
          stats.habits.map((habit, index) => (
            <View key={habit.habitId} style={styles.leaderboardRow}>
              <View style={styles.leaderboardLeft}>
                <Text style={styles.rankEmoji}>{getRankEmoji(index)}</Text>
                <View
                  style={[styles.habitDot, { backgroundColor: habit.color }]}
                />
                <Text style={styles.habitName} numberOfLines={1}>
                  {habit.habitName}
                </Text>
              </View>
              <View style={styles.leaderboardRight}>
                {habit.completedToday && (
                  <View style={styles.completedBadge}>
                    <Text style={styles.completedText}>✓</Text>
                  </View>
                )}
                <StreakBadge count={habit.currentStreak} size="medium" />
              </View>
            </View>
          ))
        )}
      </View>

      <View style={styles.statsCard}>
        <Text style={styles.cardTitle}>Quick Stats</Text>
        <View style={styles.statsGrid}>
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>{stats.totalHabits}</Text>
            <Text style={styles.statLabel}>Total Habits</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>
              {Math.round(stats.todayProgress.rate * 100)}%
            </Text>
            <Text style={styles.statLabel}>Today</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>
              {Math.round(stats.weekProgress.rate * 100)}%
            </Text>
            <Text style={styles.statLabel}>This Week</Text>
          </View>
        </View>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    padding: sizes.md,
  },
  summaryCard: {
    backgroundColor: colors.surface,
    borderRadius: sizes.radiusMd,
    padding: sizes.lg,
    marginBottom: sizes.md,
  },
  cardTitle: {
    fontSize: sizes.fontMd,
    fontWeight: '600',
    color: colors.text,
    marginBottom: sizes.sm,
  },
  summaryText: {
    fontSize: sizes.fontSm,
    color: colors.textSecondary,
    marginBottom: sizes.md,
  },
  bestStreakCard: {
    backgroundColor: colors.primaryLight,
    borderRadius: sizes.radiusMd,
    padding: sizes.lg,
    marginBottom: sizes.md,
  },
  bestStreakLabel: {
    fontSize: sizes.fontSm,
    color: colors.primaryDark,
    marginBottom: sizes.sm,
  },
  bestStreakContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  bestStreakHabit: {
    fontSize: sizes.fontLg,
    fontWeight: '600',
    color: colors.primaryDark,
    flex: 1,
  },
  leaderboardCard: {
    backgroundColor: colors.surface,
    borderRadius: sizes.radiusMd,
    padding: sizes.lg,
    marginBottom: sizes.md,
  },
  emptyText: {
    fontSize: sizes.fontSm,
    color: colors.textSecondary,
    textAlign: 'center',
    paddingVertical: sizes.md,
  },
  leaderboardRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: sizes.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  leaderboardLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  rankEmoji: {
    fontSize: sizes.fontMd,
    width: 28,
  },
  habitDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: sizes.sm,
  },
  habitName: {
    fontSize: sizes.fontSm,
    color: colors.text,
    flex: 1,
  },
  leaderboardRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  completedBadge: {
    backgroundColor: colors.primary,
    width: 20,
    height: 20,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: sizes.sm,
  },
  completedText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: 'bold',
  },
  statsCard: {
    backgroundColor: colors.surface,
    borderRadius: sizes.radiusMd,
    padding: sizes.lg,
    marginBottom: sizes.md,
  },
  statsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: sizes.sm,
  },
  statItem: {
    alignItems: 'center',
  },
  statNumber: {
    fontSize: sizes.fontXl,
    fontWeight: 'bold',
    color: colors.primary,
  },
  statLabel: {
    fontSize: sizes.fontXs,
    color: colors.textSecondary,
    marginTop: sizes.xs,
  },
});
