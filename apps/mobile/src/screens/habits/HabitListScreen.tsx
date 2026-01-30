import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  RefreshControl,
  Alert,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { HabitCard } from '../../components/habits';
import { ProgressSummary } from '../../components/progress';
import { Loading } from '../../components/common';
import { habitService } from '../../services';
import { TodayStatus, TodayHabit } from '../../types';
import { colors, sizes } from '../../constants';
import { format } from 'date-fns';

type HabitsStackParamList = {
  HabitList: undefined;
  CreateHabit: undefined;
  HabitDetail: { habitId: string };
};

type HabitListScreenProps = {
  navigation: NativeStackNavigationProp<HabitsStackParamList, 'HabitList'>;
};

export const HabitListScreen: React.FC<HabitListScreenProps> = ({ navigation }) => {
  const [todayStatus, setTodayStatus] = useState<TodayStatus | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [togglingHabits, setTogglingHabits] = useState<Set<string>>(new Set());

  const fetchTodayStatus = async (showRefresh = false) => {
    try {
      if (showRefresh) setIsRefreshing(true);
      else setIsLoading(true);

      const data = await habitService.getTodayStatus();
      setTodayStatus(data);
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to load habits');
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      fetchTodayStatus();
    }, [])
  );

  const handleToggleComplete = async (habit: TodayHabit) => {
    if (togglingHabits.has(habit.habitId)) return;

    // Optimistic update
    setTogglingHabits((prev) => new Set(prev).add(habit.habitId));
    setTodayStatus((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        habits: prev.habits.map((h) =>
          h.habitId === habit.habitId
            ? { ...h, completed: !h.completed }
            : h
        ),
        summary: {
          ...prev.summary,
          completed: habit.completed
            ? prev.summary.completed - 1
            : prev.summary.completed + 1,
          pending: habit.completed
            ? prev.summary.pending + 1
            : prev.summary.pending - 1,
        },
      };
    });

    try {
      if (habit.completed) {
        await habitService.uncompleteHabit(habit.habitId);
      } else {
        await habitService.completeHabit(habit.habitId);
      }
      // Refresh to get updated streak
      fetchTodayStatus();
    } catch (error: any) {
      // Revert optimistic update
      setTodayStatus((prev) => {
        if (!prev) return prev;
        return {
          ...prev,
          habits: prev.habits.map((h) =>
            h.habitId === habit.habitId
              ? { ...h, completed: habit.completed }
              : h
          ),
          summary: {
            ...prev.summary,
            completed: habit.completed
              ? prev.summary.completed
              : prev.summary.completed - 1,
            pending: habit.completed
              ? prev.summary.pending
              : prev.summary.pending + 1,
          },
        };
      });
      Alert.alert('Error', error.message || 'Failed to update habit');
    } finally {
      setTogglingHabits((prev) => {
        const newSet = new Set(prev);
        newSet.delete(habit.habitId);
        return newSet;
      });
    }
  };

  if (isLoading) {
    return <Loading fullScreen message="Loading habits..." />;
  }

  const today = format(new Date(), 'EEEE, MMMM d');

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.date}>{today}</Text>
      </View>

      {todayStatus && (
        <FlatList
          data={todayStatus.habits}
          keyExtractor={(item) => item.habitId}
          renderItem={({ item }) => (
            <HabitCard
              habit={item}
              onToggleComplete={() => handleToggleComplete(item)}
              onPress={() =>
                navigation.navigate('HabitDetail', { habitId: item.habitId })
              }
              isLoading={togglingHabits.has(item.habitId)}
            />
          )}
          ListHeaderComponent={
            <ProgressSummary
              completed={todayStatus.summary.completed}
              total={todayStatus.summary.total}
            />
          }
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyText}>No habits yet</Text>
              <Text style={styles.emptySubtext}>
                Create your first habit to get started
              </Text>
            </View>
          }
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl
              refreshing={isRefreshing}
              onRefresh={() => fetchTodayStatus(true)}
              colors={[colors.primary]}
            />
          }
        />
      )}

      <TouchableOpacity
        style={styles.fab}
        onPress={() => navigation.navigate('CreateHabit')}
      >
        <Text style={styles.fabText}>+</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    padding: sizes.md,
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  date: {
    fontSize: sizes.fontLg,
    fontWeight: '600',
    color: colors.text,
  },
  listContent: {
    padding: sizes.md,
    flexGrow: 1,
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: sizes.xxl,
  },
  emptyText: {
    fontSize: sizes.fontLg,
    fontWeight: '600',
    color: colors.text,
    marginBottom: sizes.xs,
  },
  emptySubtext: {
    fontSize: sizes.fontSm,
    color: colors.textSecondary,
  },
  fab: {
    position: 'absolute',
    right: sizes.lg,
    bottom: sizes.lg,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  fabText: {
    fontSize: 28,
    color: '#FFFFFF',
    fontWeight: '300',
  },
});
