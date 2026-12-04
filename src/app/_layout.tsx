/*import { useColorScheme } from '@/hooks/use-color-scheme';*/
import { PersistQueryClientProvider } from '@tanstack/react-query-persist-client';
import { Redirect, Slot, usePathname } from 'expo-router';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { AuthProvider, useAuth } from '../context/authcontext';
import { persister, queryClient } from '../utils/queryClient';

const RootLayout = () => {
  /*const colorScheme = useColorScheme();*/

  return (
    <PersistQueryClientProvider
      client={queryClient}
      persistOptions={{ persister, maxAge: 1000 * 60 * 60 * 24 }}
    >
      <AuthProvider>
        <AuthGuard />
      </AuthProvider>
    </PersistQueryClientProvider>
  );
}


function AuthGuard() {
  const { isAuthenticated, isLoading } = useAuth();
  const pathname = usePathname();
  console.log('AuthGuard pathname ->', pathname);

  if (isLoading) {
    return (
        <View style={styles.loadingAnimation}>
          <ActivityIndicator size={30} color={"#0000ff"}/>
        </View>
    );
  }

  const isOnRoute = pathname?.startsWith('/auth');

  if (!isAuthenticated && !isOnRoute) {
    return <Redirect href="/auth/login" />;
  }
  if (isAuthenticated && isOnRoute) {
    return <Redirect href="/" />;
  }

  return <Slot />;
}

const styles =  StyleSheet.create({
  loadingAnimation: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center'
  },
})
export default RootLayout;