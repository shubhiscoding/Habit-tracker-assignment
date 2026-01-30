import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Alert,
  TouchableOpacity,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RouteProp } from '@react-navigation/native';
import { StreakBadge } from '../../components/habits';
import { Loading, Button } from '../../components/common';
import { habitService } from '../../services';
import { Habit } from '../../types';
import { colors, sizes } from '../../constants';
import { format, parseISO } from 'date-fns';

type HabitsStackParamList = {
  HabitList: undefined;
  CreateHabit: undefined;
  HabitDetail: { habitId: string };
};

type HabitDetailScreenProps = {
  navigation: NativeStackNavigationProp<HabitsStackParamList, 'HabitDetail'>;
  route: RouteProp<HabitsStackParamList, 'HabitDetail'>;
};

export const HabitDetailScreen: React.FC<HabitDetailScreenProps> = ({
  navigation,
  route,
}) => {
  const { habitId } = route.params;
  const [habit, setHabit] = useState<Habit | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isDeleting, setIsDeleting] = useState(false);

  const fetchHabit = async () => {
    try {
      setIsLoading(true);
      const data = await habitService.getHabit(habitId);
      setHabit(data);
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to load habit');
      navigation.goBack();
    } finally {
      setIsLoading(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      fetchHabit();
    }, [habitId])
  );

  const handleDelete = () => {
    Alert.alert(
      'Delete Habit',
      'Are you sure you want to delete this habit? This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            setIsDeleting(true);
            try {
              await habitService.deleteHabit(habitId);
              navigation.goBack();
            } catch (error: any) {
              Alert.alert('Error', error.message || 'Failed to delete habit');
              setIsDeleting(false);
            }
          },
        },
      ]
    );
  };

  if (isLoading) {
    return <Loading fullScreen message="Loading habit..." />;
  }

  if (!habit) {
    return null;
  }

  const dayLabels = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <View style={[styles.colorDot, { backgroundColor: habit.color }]} />
        <View style={styles.headerContent}>
          <Text style={styles.name}>{habit.name}</Text>
          {habit.description && (
            <Text style={styles.description}>{habit.description}</Text>
          )}
        </View>
      </View>

      <View style={styles.streakCard}>
        <Text style={styles.streakLabel}>Current Streak</Text>
        <View style={styles.streakValue}>
          <StreakBadge
            count={habit.stats?.currentStreak || 0}
            size="large"
          />
          <Text style={styles.streakDays}>days</Text>
        </View>
        <Text style={styles.bestStreak}>
          Best: {habit.stats?.longestStreak || 0} days
        </Text>
      </View>

      {habit.stats?.recentCompletions && (
        <View style={styles.weekCard}>
          <Text style={styles.cardTitle}>This Week</Text>
          <View style={styles.weekGrid}>
            {habit.stats.recentCompletions.map((day, index) => (
              <View key={day.date} style={styles.dayColumn}>
                <Text style={styles.dayLabel}>{dayLabels[index]}</Text>
                <View
                  style={[
                    styles.dayDot,
                    {
                      backgroundColor: day.completed
                        ? habit.color
                        : colors.border,
                    },
                  ]}
                >
                  {day.completed && <Text style={styles.checkIcon}>✓</Text>}
                </View>
              </View>
            ))}
          </View>
        </View>
      )}

      <View style={styles.statsCard}>
        <Text style={styles.cardTitle}>Statistics</Text>
        <View style={styles.statRow}>
          <Text style={styles.statLabel}>Total completions</Text>
          <Text style={styles.statValue}>{habit.stats?.totalCompletions || 0}</Text>
        </View>
        <View style={styles.statRow}>
          <Text style={styles.statLabel}>Started</Text>
          <Text style={styles.statValue}>
            {format(parseISO(habit.createdAt), 'MMM d, yyyy')}
          </Text>
        </View>
      </View>

      <Button
        title="Delete Habit"
        onPress={handleDelete}
        variant="danger"
        loading={isDeleting}
        fullWidth
        style={styles.deleteButton}
      />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    flexDirection: 'row',
    padding: sizes.lg,
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  colorDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginTop: 4,
  },
  headerContent: {
    flex: 1,
    marginLeft: sizes.md,
  },
  name: {
    fontSize: sizes.fontXl,
    fontWeight: 'bold',
    color: colors.text,
  },
  description: {
    fontSize: sizes.fontSm,
    color: colors.textSecondary,
    marginTop: sizes.xs,
  },
  streakCard: {
    backgroundColor: colors.surface,
    margin: sizes.md,
    borderRadius: sizes.radiusMd,
    padding: sizes.lg,
    alignItems: 'center',
  },
  streakLabel: {
    fontSize: sizes.fontSm,
    color: colors.textSecondary,
    marginBottom: sizes.sm,
  },
  streakValue: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  streakDays: {
    fontSize: sizes.fontLg,
    color: colors.textSecondary,
    marginLeft: sizes.xs,
  },
  bestStreak: {
    fontSize: sizes.fontSm,
    color: colors.textSecondary,
    marginTop: sizes.sm,
  },
  weekCard: {
    backgroundColor: colors.surface,
    marginHorizontal: sizes.md,
    marginBottom: sizes.md,
    borderRadius: sizes.radiusMd,
    padding: sizes.lg,
  },
  cardTitle: {
    fontSize: sizes.fontMd,
    fontWeight: '600',
    color: colors.text,
    marginBottom: sizes.md,
  },
  weekGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  dayColumn: {
    alignItems: 'center',
  },
  dayLabel: {
    fontSize: sizes.fontXs,
    color: colors.textSecondary,
    marginBottom: sizes.xs,
  },
  dayDot: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkIcon: {
    color: '#FFFFFF',
    fontSize: sizes.fontSm,
    fontWeight: 'bold',
  },
  statsCard: {
    backgroundColor: colors.surface,
    marginHorizontal: sizes.md,
    marginBottom: sizes.md,
    borderRadius: sizes.radiusMd,
    padding: sizes.lg,
  },
  statRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: sizes.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  statLabel: {
    fontSize: sizes.fontSm,
    color: colors.textSecondary,
  },
  statValue: {
    fontSize: sizes.fontSm,
    fontWeight: '600',
    color: colors.text,
  },
  deleteButton: {
    margin: sizes.md,
    marginBottom: sizes.xl,
  },
});
