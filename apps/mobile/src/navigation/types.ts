export type AuthStackParamList = {
  Login: undefined;
  Signup: undefined;
};

export type HabitsStackParamList = {
  HabitList: undefined;
  CreateHabit: undefined;
  HabitDetail: { habitId: string };
};

export type MainTabParamList = {
  Today: undefined;
  Habits: undefined;
  Progress: undefined;
};

export type RootStackParamList = {
  Auth: undefined;
  Main: undefined;
};
