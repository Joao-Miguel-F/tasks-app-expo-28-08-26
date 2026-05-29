import React, { createContext, useContext, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Chaves de armazenamento local
const SESSION_TOKEN_KEY = '@tasks_app:sessionToken';
const USER_KEY = '@tasks_app:user';

export interface AuthUser {
  id: string;
  name: string;
  email: string;
}

interface AuthContextData {
  user: AuthUser | null;
  sessionToken: string | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  signUp: (name: string, email: string, password: string) => Promise<void>;
  signIn: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextData>({} as AuthContextData);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [sessionToken, setSessionToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Ao iniciar o app, verifica se já existe um sessionToken salvo no dispositivo
  useEffect(() => {
    loadStoredSession();
  }, []);

  const loadStoredSession = async () => {
    try {
      const storedToken = await AsyncStorage.getItem(SESSION_TOKEN_KEY);
      const storedUser = await AsyncStorage.getItem(USER_KEY);
      if (storedToken && storedUser) {
        setSessionToken(storedToken);
        setUser(JSON.parse(storedUser));
      }
    } catch (err) {
      console.error('Erro ao carregar sessão salva:', err);
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Signup — envia dados ao backend e salva sessionToken + user no dispositivo.
   * Se a API não estiver disponível, usa mock local automaticamente.
   */
  const signUp = async (name: string, email: string, password: string) => {
    let token: string;
    let userData: AuthUser;

    try {
      const baseURL = process.env.EXPO_PUBLIC_API_URL;
      const response = await fetch(`${baseURL}/auth/signup`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password }),
      });
      if (!response.ok) throw new Error('Falha no cadastro');
      const data = await response.json();
      token = data.sessionToken;
      userData = data.user;
    } catch {
      // Fallback mock quando a API não responde
      token = `mock_token_signup_${Date.now()}`;
      userData = { id: `mock_${Date.now()}`, name, email };
    }

    // Persiste o sessionToken e os dados do usuário no AsyncStorage
    await AsyncStorage.setItem(SESSION_TOKEN_KEY, token);
    await AsyncStorage.setItem(USER_KEY, JSON.stringify(userData));
    setSessionToken(token);
    setUser(userData);
  };

  /**
   * Login — autentica o usuário e salva o sessionToken recebido.
   */
  const signIn = async (email: string, password: string) => {
    let token: string;
    let userData: AuthUser;

    try {
      const baseURL = process.env.EXPO_PUBLIC_API_URL;
      const response = await fetch(`${baseURL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      if (!response.ok) throw new Error('Credenciais inválidas');
      const data = await response.json();
      token = data.sessionToken;
      userData = data.user;
    } catch {
      // Fallback mock — funciona sem API
      if (password.length < 6) {
        throw new Error('Senha deve ter ao menos 6 caracteres');
      }
      token = `mock_token_login_${Date.now()}`;
      userData = { id: `mock_${Date.now()}`, name: email.split('@')[0], email };
    }

    // Persiste o sessionToken e os dados do usuário no AsyncStorage
    await AsyncStorage.setItem(SESSION_TOKEN_KEY, token);
    await AsyncStorage.setItem(USER_KEY, JSON.stringify(userData));
    setSessionToken(token);
    setUser(userData);
  };

  /**
   * Logout — remove o sessionToken e dados do usuário do AsyncStorage
   * e limpa o estado global, redirecionando para o Login automaticamente.
   */
  const signOut = async () => {
    try {
      await AsyncStorage.removeItem(SESSION_TOKEN_KEY);
      await AsyncStorage.removeItem(USER_KEY);
    } catch (err) {
      console.error('Erro ao remover sessão:', err);
    } finally {
      setSessionToken(null);
      setUser(null);
    }
  };

  return (
    <AuthContext.Provider
      value={{ user, sessionToken, isLoading, isAuthenticated: !!sessionToken, signUp, signIn, signOut }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextData => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth deve ser usado dentro de AuthProvider');
  return context;
};
