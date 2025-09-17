import React, { useEffect, useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import Toast from 'react-native-toast-message';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { StatusBar } from 'react-native';
import { useTranslation } from 'react-i18next';

// Initialize i18n
import './i18n/i18n';

// Services
import { initializeAuth, getAuthToken, authApi } from './services/api';
import NotificationService from './services/notificationService';

// Screens
import LoginScreen from './screens/auth/LoginScreen';
import RegisterScreen from './screens/auth/RegisterScreen';
import OTPVerificationScreen from './screens/auth/OTPVerificationScreen';
import HomeScreen from './screens/main/HomeScreen';
import CreateReportScreen from './screens/reports/CreateReportScreen';
import ReportsListScreen from './screens/reports/ReportsListScreen';
import ReportDetailScreen from './screens/reports/ReportDetailScreen';
import ProfileScreen from './screens/profile/ProfileScreen';
import AIDashboardScreen from './screens/ai/AIDashboardScreen';

// Types
import { User } from './types';

const Stack = createStackNavigator();
const Tab = createBottomTabNavigator();

const AuthStack = () => {
  const { t } = useTranslation();
  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: '#667eea' },
        headerTintColor: '#fff',
        headerTitleStyle: { fontWeight: 'bold' },
      }}
    >
      <Stack.Screen name="Login" component={LoginScreen} options={{ title: t('auth.login') }} />
      <Stack.Screen name="Register" component={RegisterScreen} options={{ title: t('auth.register') }} />
      <Stack.Screen name="OTPVerification" component={OTPVerificationScreen} options={{ title: t('auth.otpVerification') }} />
    </Stack.Navigator>
  );
};

const ReportsStack = () => (
  <Stack.Navigator
    screenOptions={{
      headerStyle: { backgroundColor: '#667eea' },
      headerTintColor: '#fff',
      headerTitleStyle: { fontWeight: 'bold' },
    }}
  >
    <Stack.Screen name="ReportsList" component={ReportsListScreen} options={{ title: 'My Reports' }} />
    <Stack.Screen name="ReportDetail" component={ReportDetailScreen} options={{ title: 'Report Details' }} />
  </Stack.Navigator>
);

const MainTabs = () => {
  const { t } = useTranslation();
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          let iconName;

          switch (route.name) {
            case 'Home':
              iconName = 'home';
              break;
            case 'CreateReport':
              iconName = 'add-circle';
              break;
            case 'Reports':
              iconName = 'list';
              break;
            case 'AIDashboard':
              iconName = 'psychology';
              break;
            case 'Profile':
              iconName = 'person';
              break;
            default:
              iconName = 'home';
          }

          return <Icon name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: '#667eea',
        tabBarInactiveTintColor: 'gray',
        headerStyle: { backgroundColor: '#667eea' },
        headerTintColor: '#fff',
        headerTitleStyle: { fontWeight: 'bold' },
      })}
    >
      <Tab.Screen 
        name="Home" 
        component={HomeScreen} 
        options={{ title: t('navigation.home') }} 
      />
      <Tab.Screen 
        name="CreateReport" 
        component={CreateReportScreen} 
        options={{ title: t('navigation.createReport') }} 
      />
      <Tab.Screen 
        name="Reports" 
        component={ReportsStack} 
        options={{ title: t('navigation.reports'), headerShown: false }} 
      />
      <Tab.Screen 
        name="AIDashboard" 
        component={AIDashboardScreen} 
        options={{ title: '🤖 AI Insights', headerShown: false }} 
      />
      <Tab.Screen 
        name="Profile" 
        component={ProfileScreen} 
        options={{ title: t('navigation.profile') }} 
      />
    </Tab.Navigator>
  );
};

const App: React.FC = () => {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [currentUser, setCurrentUser] = useState<User | null>(null);

  useEffect(() => {
    checkAuthStatus();
    initializeNotifications();
  }, []);

  const initializeNotifications = async () => {
    try {
      const token = await NotificationService.registerForPushNotifications();
      if (token) {
        console.log('Push notification token:', token);
        // TODO: Send token to backend for user
      }
    } catch (error) {
      console.error('Failed to initialize notifications:', error);
    }
  };

  const checkAuthStatus = async () => {
    try {
      await initializeAuth();
      const token = await getAuthToken();
      
      if (token) {
        // Verify token by getting current user
        const response = await authApi.getCurrentUser();
        if (response.data && !response.error) {
          setCurrentUser(response.data);
          setIsAuthenticated(true);
        } else {
          // Token invalid, remove it
          setIsAuthenticated(false);
          setCurrentUser(null);
        }
      }
    } catch (error) {
      console.error('Auth check failed:', error);
      setIsAuthenticated(false);
      setCurrentUser(null);
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    // You might want to show a splash screen here
    return null;
  }

  return (
    <>
      <StatusBar barStyle="light-content" backgroundColor="#667eea" />
      <NavigationContainer>
        {isAuthenticated ? <MainTabs /> : <AuthStack />}
      </NavigationContainer>
      <Toast />
    </>
  );
};

export default App;
