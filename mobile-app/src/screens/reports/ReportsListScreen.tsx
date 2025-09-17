import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

const ReportsListScreen: React.FC = () => {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>My Reports</Text>
      <Text style={styles.subtitle}>Your reports will appear here</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f8f9fa',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
  },
});

export default ReportsListScreen;
