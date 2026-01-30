import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { HabitCheckbox } from './HabitCheckbox';
import { StreakBadge } from './StreakBadge';
import { colors, sizes } from '../../constants';
import { TodayHabit } from '../../types';

interface HabitCardProps {
  habit: TodayHabit;
  onToggleComplete: () => void;
  onPress: () => void;
  isLoading?: boolean;
}

export const HabitCard: React.FC<HabitCardProps> = ({
  habit,
  onToggleComplete,
  onPress,
  isLoading = false,
}) => {
  return (
    <TouchableOpacity
      style={styles.container}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <View style={[styles.colorBar, { backgroundColor: habit.color }]} />
      <HabitCheckbox
        checked={habit.completed}
        onToggle={onToggleComplete}
        color={habit.color}
        disabled={isLoading}
      />
      <View style={styles.content}>
        <View style={styles.header}>
          <Text
            style={[styles.name, habit.completed && styles.completedText]}
            numberOfLines={1}
          >
            {habit.habitName}
          </Text>
          <StreakBadge count={habit.currentStreak} />
        </View>
        {habit.description && (
          <Text style={styles.description} numberOfLines={1}>
            {habit.description}
          </Text>
        )}
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: sizes.radiusMd,
    padding: sizes.md,
    marginBottom: sizes.sm,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  colorBar: {
    width: 4,
    height: '100%',
    borderRadius: 2,
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
  },
  content: {
    flex: 1,
    marginLeft: sizes.md,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  name: {
    fontSize: sizes.fontMd,
    fontWeight: '600',
    color: colors.text,
    flex: 1,
    marginRight: sizes.sm,
  },
  completedText: {
    textDecorationLine: 'line-through',
    color: colors.textSecondary,
  },
  description: {
    fontSize: sizes.fontSm,
    color: colors.textSecondary,
    marginTop: sizes.xs,
  },
});
