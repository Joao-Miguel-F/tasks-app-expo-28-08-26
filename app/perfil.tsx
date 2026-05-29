import React, { useState } from 'react';
import {
  Alert,
  Platform,
  SafeAreaView,
  StatusBar as RNStatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useAuth } from '../src/context/AuthContext';
import { globalStyles } from '../src/styles/global';
import { useTaskStore } from '../src/store/useTaskStore';

export default function ProfileScreen() {
  const { user, signOut } = useAuth();
  const tasks = useTaskStore((state) => state.tasks);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const completed = tasks.filter((t) => t.completed).length;
  const pending = tasks.filter((t) => !t.completed).length;

  const getInitials = (name?: string) => {
    if (!name) return '?';
    return name.split(' ').slice(0, 2).map((n) => n[0]).join('').toUpperCase();
  };

  const handleLogout = () => {
    Alert.alert(
      'Sair',
      'Tem certeza que deseja encerrar sua sessão?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Sair',
          style: 'destructive',
          onPress: async () => {
            setIsLoggingOut(true);
            try {
              // Remove o sessionToken do AsyncStorage e limpa o estado global.
              // O RouteGuard em _layout.tsx redireciona automaticamente para Login.
              await signOut();
            } finally {
              setIsLoggingOut(false);
            }
          },
        },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <Text style={styles.pageTitle}>Perfil</Text>

        {/* Avatar */}
        <View style={styles.avatarWrap}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{getInitials(user?.name)}</Text>
          </View>
        </View>

        <Text style={styles.userName}>{user?.name || 'Usuário'}</Text>
        <Text style={styles.userEmail}>{user?.email || ''}</Text>

        <View style={styles.divider} />

        {/* Estatísticas do usuário */}
        <View style={styles.statsCard}>
          <Text style={styles.cardTitle}>📊 Minhas Estatísticas</Text>
          <View style={styles.statRow}>
            <Text style={styles.statLabel}>Total de tarefas</Text>
            <Text style={styles.statValue}>{tasks.length}</Text>
          </View>
          <View style={styles.statRow}>
            <Text style={styles.statLabel}>Concluídas</Text>
            <Text style={[styles.statValue, { color: '#4caf50' }]}>{completed}</Text>
          </View>
          <View style={styles.statRow}>
            <Text style={styles.statLabel}>Pendentes</Text>
            <Text style={[styles.statValue, { color: '#ff9800' }]}>{pending}</Text>
          </View>
        </View>

        {/* Dados da conta */}
        <View style={styles.infoCard}>
          <Text style={styles.cardTitle}>👤 Dados da Conta</Text>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Nome</Text>
            <Text style={styles.infoValue} numberOfLines={1}>{user?.name || '—'}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>E-mail</Text>
            <Text style={styles.infoValue} numberOfLines={1}>{user?.email || '—'}</Text>
          </View>
        </View>

        {/* Botão Sair */}
        <TouchableOpacity
          style={[styles.logoutBtn, isLoggingOut && styles.logoutBtnDisabled]}
          onPress={handleLogout}
          disabled={isLoggingOut}
          activeOpacity={0.8}
        >
          <Text style={styles.logoutIcon}>🚪</Text>
          <Text style={styles.logoutText}>{isLoggingOut ? 'Saindo...' : 'Sair'}</Text>
        </TouchableOpacity>

        <Text style={styles.hint}>Você precisará fazer login novamente após sair.</Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: globalStyles.backgroundColor,
    paddingTop: Platform.OS === 'android' ? RNStatusBar.currentHeight : 0,
  },
  container: { flex: 1, paddingHorizontal: 16, paddingTop: 24, alignItems: 'center' },
  pageTitle: { fontSize: 28, fontWeight: 'bold', marginBottom: 24, textAlign: 'center' },
  avatarWrap: { marginBottom: 14 },
  avatar: {
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: globalStyles.primaryColor,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 6,
  },
  avatarText: { color: '#fff', fontSize: 34, fontWeight: '700' },
  userName: { fontSize: 22, fontWeight: '700', color: '#111', marginBottom: 4 },
  userEmail: { fontSize: 14, color: '#888', marginBottom: 20 },
  divider: { width: '100%', height: 1, backgroundColor: '#eee', marginBottom: 20 },
  statsCard: {
    width: '100%',
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20,
    marginBottom: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    borderLeftWidth: 4,
    borderLeftColor: globalStyles.primaryColor,
  },
  infoCard: {
    width: '100%',
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20,
    marginBottom: 24,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    borderLeftWidth: 4,
    borderLeftColor: globalStyles.primaryColor,
  },
  cardTitle: { fontSize: 16, fontWeight: 'bold', marginBottom: 14, color: '#333' },
  statRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#f5f5f5',
  },
  statLabel: { fontSize: 14, color: '#555' },
  statValue: { fontSize: 16, fontWeight: 'bold', color: '#333' },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#f5f5f5',
  },
  infoLabel: { fontSize: 14, color: '#666', fontWeight: '500' },
  infoValue: { fontSize: 14, color: '#111', maxWidth: '55%', textAlign: 'right' },
  logoutBtn: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#fff0f0',
    borderWidth: 1.5,
    borderColor: '#ffcdd2',
    borderRadius: 10,
    paddingVertical: 15,
    gap: 8,
  },
  logoutBtnDisabled: { opacity: 0.6 },
  logoutIcon: { fontSize: 18 },
  logoutText: { color: '#c62828', fontSize: 16, fontWeight: '700' },
  hint: { marginTop: 10, fontSize: 12, color: '#bbb', textAlign: 'center' },
});
