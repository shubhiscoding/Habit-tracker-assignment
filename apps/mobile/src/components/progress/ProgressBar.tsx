import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { colors, sizes } from '../../constants';

interface ProgressBarProps {
  progress: number; // 0-1
  color?: string;
  height?: number;
  showPercentage?: boolean;
}

export const ProgressBar: React.FC<ProgressBarProps> = ({
  progress,
  color = colors.primary,
  height = 8,
  showPercentage = false,
}) => {
  const percentage = Math.round(progress * 100);

  return (
    <View style={styles.container}>
      <View style={[styles.track, { height }]}>
        <View
          style={[
            styles.fill,
            {
              width: `${percentage}%`,
              backgroundColor: color,
              height,
            },
          ]}
        />
      </View>
      {showPercentage && <Text style={styles.percentage}>{percentage}%</Text>}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  track: {
    flex: 1,
    backgroundColor: colors.border,
    borderRadius: sizes.radiusFull,
    overflow: 'hidden',
  },
  fill: {
    borderRadius: sizes.radiusFull,
  },
  percentage: {
    marginLeft: sizes.sm,
    fontSize: sizes.fontSm,
    fontWeight: '600',
    color: colors.textSecondary,
    minWidth: 40,
    textAlign: 'right',
  },
});
