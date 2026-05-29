import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Feather, AntDesign } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { TaskItem as TaskType, useTaskStore } from '../store/useTaskStore';

interface TaskItemProps {
  task: TaskType;
  updateMode: () => void;
}

// TaskItem busca a action deleteTask diretamente da store (sem prop drilling)
const TaskItem: React.FC<TaskItemProps> = ({ task, updateMode }) => {
  const deleteTask = useTaskStore((state) => state.deleteTask);
  const router = useRouter();

  const isOverdue =
    task.dueDate && new Date(task.dueDate) < new Date(new Date().setHours(0, 0, 0, 0));

  return (
    <TouchableOpacity
      style={styles.task}
      onPress={() => router.push(`/task/${task._id}`)}
      activeOpacity={0.85}
    >
      <View style={styles.contentContainer}>
        <Text style={[styles.text, !!task.completed && styles.textCompleted]}>
          {task.text}
        </Text>
        {task.dueDate && (
          <Text style={[styles.dateText, isOverdue ? styles.dateOverdue : styles.dateOnTime]}>
            Até: {new Date(task.dueDate).toLocaleDateString()}
          </Text>
        )}
      </View>
      <View style={styles.icons}>
        <TouchableOpacity onPress={updateMode} accessibilityRole="button">
          <Feather name="edit" size={20} color="#fff" style={styles.icon} />
        </TouchableOpacity>
        <TouchableOpacity onPress={() => deleteTask(task._id)} accessibilityRole="button">
          <AntDesign name="delete" size={20} color="#fff" style={styles.icon} />
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  task: {
    backgroundColor: '#000',
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: 8,
    marginTop: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  contentContainer: { flex: 1, marginRight: 10 },
  text: { color: '#fff', fontSize: 16 },
  textCompleted: { textDecorationLine: 'line-through', color: '#aaa' },
  dateText: { fontSize: 12, marginTop: 4, fontWeight: 'bold' },
  dateOverdue: { color: '#e53935' },
  dateOnTime: { color: '#43a047' },
  icons: { flexDirection: 'row', gap: 16 },
  icon: { padding: 2 },
});

export default TaskItem;
