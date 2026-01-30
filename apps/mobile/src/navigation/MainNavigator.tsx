import React from 'react';
import { TouchableOpacity, Text, StyleSheet } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import {
  HabitListScreen,
  CreateHabitScreen,
  HabitDetailScreen,
} from '../screens/habits';
import { ProgressScreen } from '../screens/progress';
import { useAuth } from '../context';
import { colors, sizes } from '../constants';
import { MainTabParamList, HabitsStackParamList } from './types';

const Tab = createBottomTabNavigator<MainTabParamList>();
const HabitsStack = createNativeStackNavigator<HabitsStackParamList>();

const HabitsStackNavigator: React.FC = () => {
  return (
    <HabitsStack.Navigator>
      <HabitsStack.Screen
        name="HabitList"
        component={HabitListScreen}
        options={{ headerShown: false }}
      />
      <HabitsStack.Screen
        name="CreateHabit"
        component={CreateHabitScreen}
        options={{
          title: 'New Habit',
          headerStyle: { backgroundColor: colors.surface },
          headerTintColor: colors.text,
        }}
      />
      <HabitsStack.Screen
        name="HabitDetail"
        component={HabitDetailScreen}
        options={{
          title: 'Habit Details',
          headerStyle: { backgroundColor: colors.surface },
          headerTintColor: colors.text,
        }}
      />
    </HabitsStack.Navigator>
  );
};

const SettingsButton: React.FC = () => {
  const { logout } = useAuth();

  return (
    <TouchableOpacity onPress={logout} style={styles.logoutButton}>
      <Text style={styles.logoutText}>Logout</Text>
    </TouchableOpacity>
  );
};

export const MainNavigator: React.FC = () => {
  return (
    <Tab.Navigator
      screenOptions={{
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textSecondary,
        tabBarStyle: {
          backgroundColor: colors.surface,
          borderTopColor: colors.border,
        },
        headerStyle: {
          backgroundColor: colors.surface,
        },
        headerTintColor: colors.text,
      }}
    >
      <Tab.Screen
        name="Today"
        component={HabitsStackNavigator}
        options={{
          headerShown: false,
          tabBarIcon: ({ color }) => (
            <Text style={[styles.tabIcon, { color }]}>📋</Text>
          ),
        }}
      />
      <Tab.Screen
        name="Progress"
        component={ProgressScreen}
        options={{
          title: 'Progress',
          tabBarIcon: ({ color }) => (
            <Text style={[styles.tabIcon, { color }]}>📊</Text>
          ),
          headerRight: () => <SettingsButton />,
        }}
      />
    </Tab.Navigator>
  );
};

const styles = StyleSheet.create({
  tabIcon: {
    fontSize: 20,
  },
  logoutButton: {
    marginRight: sizes.md,
    padding: sizes.xs,
  },
  logoutText: {
    color: colors.error,
    fontSize: sizes.fontSm,
    fontWeight: '500',
  },
});
