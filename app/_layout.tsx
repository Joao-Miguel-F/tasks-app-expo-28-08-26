import { useEffect } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { Tabs, useRouter, useSegments } from 'expo-router';
import { AntDesign, Feather } from '@expo/vector-icons';
import { AuthProvider, useAuth } from '../src/context/AuthContext';

/**
 * RouteGuard — protege as rotas internas verificando o sessionToken.
 *
 * Regras:
 * - Enquanto carrega do AsyncStorage → exibe spinner.
 * - Não autenticado + tentando acessar rota interna → redireciona para /(auth)/login.
 * - Autenticado + acessando rota de auth → redireciona para / (área protegida).
 */
function RouteGuard({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isLoading } = useAuth();
  const segments = useSegments();
  const router = useRouter();

  useEffect(() => {
    if (isLoading) return;

    const inAuthGroup = segments[0] === '(auth)';

    if (!isAuthenticated && !inAuthGroup) {
      // Usuário não autenticado tentando acessar área interna → Login
      router.replace('/(auth)/login');
    } else if (isAuthenticated && inAuthGroup) {
      // Usuário já autenticado acessando tela de auth → Área interna
      router.replace('/');
    }
  }, [isAuthenticated, isLoading, segments]);

  if (isLoading) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#fff' }}>
        <ActivityIndicator size="large" color="#000" />
      </View>
    );
  }

  return <>{children}</>;
}

/**
 * RootLayout — raiz de toda a navegação.
 * Envolve o app no AuthProvider e aplica o RouteGuard.
 */
export default function RootLayout() {
  return (
    <AuthProvider>
      <RouteGuard>
        <Tabs
          screenOptions={{
            headerShown: false,
            tabBarActiveTintColor: '#000',
            tabBarInactiveTintColor: '#999',
            tabBarStyle: {
              backgroundColor: '#fff',
              borderTopWidth: 1,
              borderTopColor: '#eee',
            },
          }}
        >
          <Tabs.Screen
            name="index"
            options={{
              title: 'Minhas Tarefas',
              tabBarIcon: ({ color, size }) => (
                <AntDesign name="checksquareo" size={size} color={color} />
              ),
            }}
          />
          <Tabs.Screen
            name="settings"
            options={{
              title: 'Configurações',
              tabBarIcon: ({ color, size }) => (
                <Feather name="settings" size={size} color={color} />
              ),
            }}
          />
          <Tabs.Screen
            name="perfil"
            options={{
              title: 'Perfil',
              tabBarIcon: ({ color, size }) => (
                <Feather name="user" size={size} color={color} />
              ),
            }}
          />
          <Tabs.Screen
            name="task/[id]"
            options={{ href: null }}
          />
          {/* Esconde o grupo de auth da tab bar */}
          <Tabs.Screen
            name="(auth)"
            options={{ href: null }}
          />
        </Tabs>
      </RouteGuard>
    </AuthProvider>
  );
}
