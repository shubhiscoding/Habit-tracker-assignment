import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { ProgressBar } from './ProgressBar';
import { colors, sizes } from '../../constants';

interface ProgressSummaryProps {
  completed: number;
  total: number;
  label?: string;
}

export const ProgressSummary: React.FC<ProgressSummaryProps> = ({
  completed,
  total,
  label = 'habits completed',
}) => {
  const progress = total > 0 ? completed / total : 0;

  return (
    <View style={styles.container}>
      <Text style={styles.count}>
        {completed}/{total} {label}
      </Text>
      <ProgressBar progress={progress} showPercentage />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.surface,
    borderRadius: sizes.radiusMd,
    padding: sizes.md,
    marginBottom: sizes.md,
  },
  count: {
    fontSize: sizes.fontSm,
    color: colors.textSecondary,
    marginBottom: sizes.sm,
  },
});
