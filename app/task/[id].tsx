import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  Platform,
  StatusBar as RNStatusBar,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useTaskStore } from '../../src/store/useTaskStore';
import { globalStyles } from '../../src/styles/global';
import { AntDesign, Feather } from '@expo/vector-icons';

export default function TaskDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();

  // Busca a task específica diretamente na store (seletor)
  const task = useTaskStore((state) => state.tasks.find((t) => t._id === id));
  const deleteTask = useTaskStore((state) => state.deleteTask);

  if (!task) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.container}>
          <Text style={styles.notFound}>Tarefa não encontrada.</Text>
          <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
            <Text style={styles.backButtonText}>← Voltar</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  const isOverdue =
    task.dueDate && new Date(task.dueDate) < new Date(new Date().setHours(0, 0, 0, 0));

  const handleDelete = () => {
    deleteTask(task._id);
    router.back();
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.container}>
        {/* Header */}
        <View style={styles.headerRow}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
            <AntDesign name="arrowleft" size={22} color="#fff" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Detalhes da Tarefa</Text>
          <TouchableOpacity onPress={handleDelete} style={styles.deleteBtn}>
            <AntDesign name="delete" size={22} color="#fff" />
          </TouchableOpacity>
        </View>

        {/* Card */}
        <View style={styles.card}>
          <Text style={styles.taskText}>{task.text}</Text>

          <View style={styles.badge}>
            <View style={[styles.statusDot, { backgroundColor: task.completed ? '#4caf50' : '#ff9800' }]} />
            <Text style={styles.statusText}>
              {task.completed ? 'Concluída' : 'Pendente'}
            </Text>
          </View>

          {task.dueDate && (
            <View style={styles.infoRow}>
              <Feather name="calendar" size={16} color={isOverdue ? '#e53935' : '#43a047'} />
              <Text style={[styles.infoText, isOverdue ? styles.overdue : styles.onTime]}>
                Data limite: {new Date(task.dueDate).toLocaleDateString('pt-BR')}
                {isOverdue ? '  ⚠️ Atrasada' : ''}
              </Text>
            </View>
          )}

          <View style={styles.infoRow}>
            <AntDesign name="idcard" size={16} color="#888" />
            <Text style={styles.idText}>ID: {task._id}</Text>
          </View>
        </View>

        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <Text style={styles.backButtonText}>← Voltar para a lista</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: globalStyles.backgroundColor,
    paddingTop: Platform.OS === 'android' ? RNStatusBar.currentHeight : 0,
  },
  container: { flexGrow: 1, paddingHorizontal: 16, paddingBottom: 32 },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: globalStyles.primaryColor,
    paddingVertical: 16,
    paddingHorizontal: 16,
    borderRadius: 12,
    marginTop: 16,
    marginBottom: 24,
  },
  headerTitle: { color: '#fff', fontSize: 18, fontWeight: 'bold', flex: 1, textAlign: 'center' },
  backBtn: { padding: 4 },
  deleteBtn: { padding: 4 },
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 24,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.12,
    shadowRadius: 6,
    marginBottom: 24,
    borderLeftWidth: 5,
    borderLeftColor: globalStyles.primaryColor,
  },
  taskText: { fontSize: 22, fontWeight: 'bold', color: '#222', marginBottom: 16, lineHeight: 30 },
  badge: { flexDirection: 'row', alignItems: 'center', marginBottom: 16 },
  statusDot: { width: 10, height: 10, borderRadius: 5, marginRight: 8 },
  statusText: { fontSize: 15, color: '#555', fontWeight: '600' },
  infoRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 12 },
  infoText: { fontSize: 14, fontWeight: '600' },
  overdue: { color: '#e53935' },
  onTime: { color: '#43a047' },
  idText: { fontSize: 12, color: '#aaa', flex: 1 },
  notFound: { fontSize: 18, color: '#666', textAlign: 'center', marginTop: 40 },
  backButton: {
    backgroundColor: globalStyles.primaryColor,
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: 'center',
  },
  backButtonText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
});
