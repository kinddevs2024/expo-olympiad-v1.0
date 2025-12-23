import { Redirect } from 'expo-router';
import { useAuth } from '../../src/context/AuthContext';
import Auth from '../../src/pages/Auth/Auth';

export default function AuthScreen() {
  const { isAuthenticated } = useAuth();

  if (isAuthenticated) {
    return <Redirect href="/dashboard" />;
  }

  return <Auth />;
}

