import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  Platform,
  StatusBar as RNStatusBar,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { useTaskStore } from '../src/store/useTaskStore';
import { globalStyles } from '../src/styles/global';

export default function SettingsScreen() {
  const deleteAllTasks = useTaskStore((state) => state.deleteAllTasks);
  const tasks = useTaskStore((state) => state.tasks);

  const handleClearAll = () => {
    Alert.alert(
      'Apagar todas as tarefas',
      'Tem certeza que deseja apagar todas as tarefas? Esta ação não pode ser desfeita.',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Apagar',
          style: 'destructive',
          onPress: () => {
            deleteAllTasks();
            Alert.alert('Pronto!', 'Todas as tarefas foram removidas.');
          },
        },
      ]
    );
  };

  const completed = tasks.filter((t) => t.completed).length;
  const pending = tasks.filter((t) => !t.completed).length;

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <Text style={styles.title}>Configurações</Text>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>📊 Estatísticas</Text>
          <View style={styles.stat}>
            <Text style={styles.statLabel}>Total de tarefas</Text>
            <Text style={styles.statValue}>{tasks.length}</Text>
          </View>
          <View style={styles.stat}>
            <Text style={styles.statLabel}>Concluídas</Text>
            <Text style={[styles.statValue, { color: '#4caf50' }]}>{completed}</Text>
          </View>
          <View style={styles.stat}>
            <Text style={styles.statLabel}>Pendentes</Text>
            <Text style={[styles.statValue, { color: '#ff9800' }]}>{pending}</Text>
          </View>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>🗑️ Gerenciamento</Text>
          <Text style={styles.cardDescription}>
            Apague todas as tarefas locais do aplicativo. Esta ação é irreversível.
          </Text>
          <TouchableOpacity style={styles.dangerButton} onPress={handleClearAll}>
            <Text style={styles.dangerButtonText}>Apagar todas as tarefas</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>⚙️ Sobre o App</Text>
          <Text style={styles.info}>Versão: 2.0.0</Text>
          <Text style={styles.info}>Estado global: Zustand + AsyncStorage</Text>
          <Text style={styles.info}>Navegação: Expo Router (Tabs + Stack)</Text>
          <Text style={styles.info}>Framework: React Native + Expo</Text>
        </View>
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
  container: { flex: 1, paddingHorizontal: 16, paddingTop: 24 },
  title: { fontSize: 28, fontWeight: 'bold', marginBottom: 24, textAlign: 'center' },
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20,
    marginBottom: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    borderLeftWidth: 4,
    borderLeftColor: globalStyles.primaryColor,
  },
  cardTitle: { fontSize: 18, fontWeight: 'bold', marginBottom: 12, color: '#333' },
  cardDescription: { fontSize: 14, color: '#666', marginBottom: 16, lineHeight: 20 },
  stat: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: '#f0f0f0' },
  statLabel: { fontSize: 15, color: '#555' },
  statValue: { fontSize: 18, fontWeight: 'bold', color: '#333' },
  info: { fontSize: 14, color: '#555', marginBottom: 6 },
  dangerButton: {
    backgroundColor: '#ff4d4d',
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 8,
    alignItems: 'center',
  },
  dangerButtonText: { color: '#fff', fontWeight: 'bold', fontSize: 15 },
});
