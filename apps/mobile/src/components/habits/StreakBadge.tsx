import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { colors, sizes } from '../../constants';

interface StreakBadgeProps {
  count: number;
  showFire?: boolean;
  size?: 'small' | 'medium' | 'large';
}

export const StreakBadge: React.FC<StreakBadgeProps> = ({
  count,
  showFire = true,
  size = 'small',
}) => {
  const getFontSize = () => {
    switch (size) {
      case 'small':
        return sizes.fontXs;
      case 'medium':
        return sizes.fontSm;
      case 'large':
        return sizes.fontMd;
    }
  };

  if (count === 0 && size === 'small') {
    return null;
  }

  return (
    <View style={styles.container}>
      {showFire && <Text style={[styles.fire, { fontSize: getFontSize() }]}>🔥</Text>}
      <Text style={[styles.count, { fontSize: getFontSize() }]}>{count}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  fire: {
    marginRight: 2,
  },
  count: {
    fontWeight: '600',
    color: colors.streak,
  },
});
