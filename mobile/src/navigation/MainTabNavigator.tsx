import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Text, View } from 'react-native';
import { COLORS } from '../constants/theme';

// Tab screens
import { TodayScreen } from '../screens/tabs/TodayScreen';
import { TasksScreen } from '../screens/tabs/TasksScreen';
import { FinanceScreen } from '../screens/tabs/FinanceScreen';
import { GoalsScreen } from '../screens/tabs/GoalsScreen';
import { MoreScreen } from '../screens/tabs/MoreScreen';

// Secondary screens
import { HabitsScreen } from '../screens/secondary/HabitsScreen';
import { HealthScreen } from '../screens/secondary/HealthScreen';
import { EducationScreen } from '../screens/secondary/EducationScreen';
import { ProjectsScreen } from '../screens/secondary/ProjectsScreen';
import { CalendarScreen } from '../screens/secondary/CalendarScreen';
import { RewardsScreen } from '../screens/secondary/RewardsScreen';
import { BucketListScreen } from '../screens/secondary/BucketListScreen';
import { InsightsScreen } from '../screens/secondary/InsightsScreen';
import { SettingsScreen } from '../screens/secondary/SettingsScreen';

const Tab = createBottomTabNavigator();
const MoreStack = createNativeStackNavigator();

const MoreStackNavigator = () => {
  return (
    <MoreStack.Navigator screenOptions={{ headerShown: false }}>
      <MoreStack.Screen name="MoreMain" component={MoreScreen} />
      <MoreStack.Screen name="Habits" component={HabitsScreen} />
      <MoreStack.Screen name="Health" component={HealthScreen} />
      <MoreStack.Screen name="Education" component={EducationScreen} />
      <MoreStack.Screen name="Projects" component={ProjectsScreen} />
      <MoreStack.Screen name="Calendar" component={CalendarScreen} />
      <MoreStack.Screen name="Rewards" component={RewardsScreen} />
      <MoreStack.Screen name="BucketList" component={BucketListScreen} />
      <MoreStack.Screen name="Insights" component={InsightsScreen} />
      <MoreStack.Screen name="Settings" component={SettingsScreen} />
    </MoreStack.Navigator>
  );
};

export const MainTabNavigator = () => {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: COLORS.primary,
        tabBarInactiveTintColor: COLORS.textMuted,
        tabBarStyle: {
          backgroundColor: COLORS.cardBg,
          borderTopColor: COLORS.cardBorder,
          height: 60,
          paddingBottom: 8,
          paddingTop: 8,
        },
        tabBarLabelStyle: {
          fontSize: 10,
          fontWeight: '700',
        },
      }}
    >
      <Tab.Screen
        name="Today"
        component={TodayScreen}
        options={{
          tabBarIcon: ({ color }) => <Text style={{ color, fontSize: 18 }}>☀️</Text>,
        }}
      />
      <Tab.Screen
        name="Tasks"
        component={TasksScreen}
        options={{
          tabBarIcon: ({ color }) => <Text style={{ color, fontSize: 18 }}>✓</Text>,
        }}
      />
      <Tab.Screen
        name="Finance"
        component={FinanceScreen}
        options={{
          tabBarIcon: ({ color }) => <Text style={{ color, fontSize: 18 }}>💼</Text>,
        }}
      />
      <Tab.Screen
        name="Goals"
        component={GoalsScreen}
        options={{
          tabBarIcon: ({ color }) => <Text style={{ color, fontSize: 18 }}>🎯</Text>,
        }}
      />
      <Tab.Screen
        name="More"
        component={MoreStackNavigator}
        options={{
          tabBarIcon: ({ color }) => <Text style={{ color, fontSize: 18 }}>⋯</Text>,
        }}
      />
    </Tab.Navigator>
  );
};
