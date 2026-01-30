import React from 'react';
import { TouchableOpacity, StyleSheet, View } from 'react-native';
import { colors, sizes } from '../../constants';

interface HabitCheckboxProps {
  checked: boolean;
  onToggle: () => void;
  color?: string;
  disabled?: boolean;
}

export const HabitCheckbox: React.FC<HabitCheckboxProps> = ({
  checked,
  onToggle,
  color = colors.primary,
  disabled = false,
}) => {
  return (
    <TouchableOpacity
      style={[
        styles.checkbox,
        {
          backgroundColor: checked ? color : 'transparent',
          borderColor: checked ? color : colors.border,
        },
        disabled && styles.disabled,
      ]}
      onPress={onToggle}
      disabled={disabled}
      activeOpacity={0.7}
    >
      {checked && <View style={styles.checkmark} />}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  checkbox: {
    width: 28,
    height: 28,
    borderRadius: sizes.radiusSm,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkmark: {
    width: 12,
    height: 6,
    borderLeftWidth: 2,
    borderBottomWidth: 2,
    borderColor: '#FFFFFF',
    transform: [{ rotate: '-45deg' }, { translateY: -2 }],
  },
  disabled: {
    opacity: 0.5,
  },
});
