/*import { useColorScheme } from '@/hooks/use-color-scheme';*/
import { Redirect, Slot, usePathname } from 'expo-router';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { AuthProvider, useAuth } from '../context/authcontext';

const RootLayout = () => {
  /*const colorScheme = useColorScheme();*/

  return (
    <AuthProvider>
      <AuthGuard />
    </AuthProvider>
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