import { Stack } from 'expo-router';
import { AuthProvider } from '../src/context/AuthContext';
import { SocketProvider } from '../src/context/SocketContext';
import { ThemeProvider } from '../src/context/ThemeContext';
import { TranslationProvider } from '../src/context/TranslationContext';
import { StatusBar } from 'expo-status-bar';

export default function RootLayout() {
  return (
    <TranslationProvider>
      <AuthProvider>
        <ThemeProvider>
          <SocketProvider>
            <StatusBar style="light" />
            <Stack screenOptions={{ headerShown: false }}>
              <Stack.Screen name="(auth)" />
              <Stack.Screen name="(tabs)" />
              <Stack.Screen name="index" />
              <Stack.Screen name="olympiad" />
              <Stack.Screen name="portfolio" />
            </Stack>
          </SocketProvider>
        </ThemeProvider>
      </AuthProvider>
    </TranslationProvider>
  );
}

