import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
} from 'react-native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Button, Input } from '../../components/common';
import { habitService } from '../../services';
import { colors, sizes, habitColors } from '../../constants';

type HabitsStackParamList = {
  HabitList: undefined;
  CreateHabit: undefined;
  HabitDetail: { habitId: string };
};

type CreateHabitScreenProps = {
  navigation: NativeStackNavigationProp<HabitsStackParamList, 'CreateHabit'>;
};

export const CreateHabitScreen: React.FC<CreateHabitScreenProps> = ({
  navigation,
}) => {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [selectedColor, setSelectedColor] = useState(habitColors[0]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleCreate = async () => {
    if (!name.trim()) {
      setError('Habit name is required');
      return;
    }

    setIsLoading(true);
    setError('');

    try {
      await habitService.createHabit(name.trim(), description.trim() || undefined, selectedColor);
      navigation.goBack();
    } catch (err: any) {
      Alert.alert(
        'Error',
        err.response?.data?.error?.message || err.message || 'Failed to create habit'
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Input
        label="Habit Name"
        value={name}
        onChangeText={(text) => {
          setName(text);
          setError('');
        }}
        placeholder="e.g., Exercise, Read, Meditate"
        error={error}
      />

      <Input
        label="Description (optional)"
        value={description}
        onChangeText={setDescription}
        placeholder="e.g., 30 minutes of workout"
        multiline
        numberOfLines={3}
      />

      <Text style={styles.label}>Color</Text>
      <View style={styles.colorGrid}>
        {habitColors.map((color) => (
          <TouchableOpacity
            key={color}
            style={[
              styles.colorButton,
              { backgroundColor: color },
              selectedColor === color && styles.colorSelected,
            ]}
            onPress={() => setSelectedColor(color)}
          >
            {selectedColor === color && (
              <View style={styles.checkmark} />
            )}
          </TouchableOpacity>
        ))}
      </View>

      <View style={styles.preview}>
        <Text style={styles.previewLabel}>Preview</Text>
        <View style={styles.previewCard}>
          <View style={[styles.previewColorBar, { backgroundColor: selectedColor }]} />
          <View
            style={[
              styles.previewCheckbox,
              { borderColor: selectedColor },
            ]}
          />
          <View style={styles.previewContent}>
            <Text style={styles.previewName}>{name || 'Habit Name'}</Text>
            {description ? (
              <Text style={styles.previewDescription} numberOfLines={1}>
                {description}
              </Text>
            ) : null}
          </View>
        </View>
      </View>

      <Button
        title="Create Habit"
        onPress={handleCreate}
        loading={isLoading}
        fullWidth
        style={styles.button}
      />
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
  label: {
    fontSize: sizes.fontSm,
    fontWeight: '500',
    color: colors.text,
    marginBottom: sizes.sm,
  },
  colorGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: sizes.lg,
  },
  colorButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    marginRight: sizes.sm,
    marginBottom: sizes.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  colorSelected: {
    borderWidth: 3,
    borderColor: colors.text,
  },
  checkmark: {
    width: 16,
    height: 8,
    borderLeftWidth: 3,
    borderBottomWidth: 3,
    borderColor: '#FFFFFF',
    transform: [{ rotate: '-45deg' }, { translateY: -2 }],
  },
  preview: {
    marginBottom: sizes.lg,
  },
  previewLabel: {
    fontSize: sizes.fontSm,
    color: colors.textSecondary,
    marginBottom: sizes.sm,
  },
  previewCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: sizes.radiusMd,
    padding: sizes.md,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  previewColorBar: {
    width: 4,
    height: '100%',
    borderRadius: 2,
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
  },
  previewCheckbox: {
    width: 24,
    height: 24,
    borderRadius: sizes.radiusSm,
    borderWidth: 2,
    marginLeft: sizes.sm,
  },
  previewContent: {
    flex: 1,
    marginLeft: sizes.md,
  },
  previewName: {
    fontSize: sizes.fontMd,
    fontWeight: '600',
    color: colors.text,
  },
  previewDescription: {
    fontSize: sizes.fontSm,
    color: colors.textSecondary,
    marginTop: sizes.xs,
  },
  button: {
    marginTop: sizes.md,
  },
});
