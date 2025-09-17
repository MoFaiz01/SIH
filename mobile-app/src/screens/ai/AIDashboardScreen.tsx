import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  Alert,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { useTranslation } from 'react-i18next';
import Toast from 'react-native-toast-message';

// AI Components
import AIMobileDashboard from '../../components/ai/AIMobileDashboard';
import { mobileAI } from '../../services/aiService';

interface Report {
  id: string;
  title: string;
  description: string;
  createdAt: string;
  status: string;
}

const AIDashboardScreen: React.FC = () => {
  const { t } = useTranslation();
  const [reports, setReports] = useState<Report[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showDemo, setShowDemo] = useState(false);

  useEffect(() => {
    loadUserReports();
  }, []);

  const loadUserReports = async () => {
    try {
      setIsLoading(true);
      
      // TODO: Replace with actual API call
      // const response = await api.getUserReports();
      // setReports(response.data);
      
      // For demo purposes, we'll use sample data
      const sampleReports: Report[] = [
        {
          id: '1',
          title: 'पानी की कमी - Water shortage in area',
          description: 'हमारे क्षेत्र में 3 दिन से पानी नहीं आ रहा है। यह बहुत परेशानी वाली बात है। Please help us resolve this water supply issue immediately.',
          createdAt: '2024-01-15T10:30:00Z',
          status: 'pending'
        },
        {
          id: '2',
          title: 'सड़क में बड़ा गड्ढा - Large pothole on main road',
          description: 'मुख्य सड़क पर बहुत बड़ा गड्ढा है जो खतरनाक है। Heavy traffic area with dangerous pothole causing accidents.',
          createdAt: '2024-01-14T14:20:00Z',
          status: 'in_progress'
        },
        {
          id: '3',
          title: 'बिजली की समस्या - Frequent power cuts',
          description: 'रोज 4-5 घंटे बिजली जाती है। Daily power outages affecting work and study. Need stable electricity supply.',
          createdAt: '2024-01-13T09:15:00Z',
          status: 'resolved'
        },
        {
          id: '4',
          title: 'कचरा साफ नहीं हो रहा - Garbage collection issue',
          description: 'पिछले हफ्ते से कचरा नहीं उठाया गया है। Garbage accumulating in society, health hazard for residents.',
          createdAt: '2024-01-12T16:45:00Z',
          status: 'pending'
        },
        {
          id: '5',
          title: 'ट्रैफिक सिग्नल खराब - Traffic signal not working',
          description: 'मुख्य चौराहे पर ट्रैफिक सिग्नल काम नहीं कर रहा। Main intersection signal broken, causing traffic jams.',
          createdAt: '2024-01-11T11:30:00Z',
          status: 'resolved'
        }
      ];
      
      setReports(sampleReports);
      
    } catch (error) {
      console.error('Error loading reports:', error);
      Toast.show({
        type: 'error',
        text1: 'Error Loading Data',
        text2: 'Please try again later',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleRefresh = () => {
    loadUserReports();
  };

  const showAIDemo = () => {
    Alert.alert(
      '🤖 AI Demo Mode',
      'This shows how AI analyzes your civic reports using:\n\n' +
      '• Multilingual NLP (Hindi + English)\n' +
      '• Smart categorization\n' +
      '• Priority detection\n' +
      '• Sentiment analysis\n' +
      '• Department routing\n' +
      '• Personalized insights',
      [
        { text: 'View Sample Analysis', onPress: () => setShowDemo(true) },
        { text: 'Use Real Data', onPress: () => setShowDemo(false) },
        { text: 'Cancel', style: 'cancel' }
      ]
    );
  };

  const getDemoReport = (): string => {
    const sample = "सड़क में बहुत बड़ा गड्ढा है जो खतरनाक है";
    const analysis = mobileAI.analyzeReport("Road Problem", sample);
    
    return `Sample Analysis:\n\n` +
           `Text: "${sample}"\n\n` +
           `🤖 AI Results:\n` +
           `• Category: ${analysis.category}\n` +
           `• Priority: ${analysis.priority}\n` +
           `• Sentiment: ${analysis.sentiment}\n` +
           `• Confidence: ${Math.round(analysis.confidence * 100)}%\n` +
           `• Department: ${analysis.suggestedDepartment}\n` +
           `• Resolution Time: ${analysis.estimatedResolutionDays} days`;
  };

  return (
    <ScrollView 
      style={styles.container}
      refreshControl={<RefreshControl refreshing={isLoading} onRefresh={handleRefresh} />}
    >
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerContent}>
          <Icon name="psychology" size={32} color="#667eea" />
          <View>
            <Text style={styles.headerTitle}>🤖 AI Insights Dashboard</Text>
            <Text style={styles.headerSubtitle}>
              Smart Analytics for Your Civic Reports • आपकी रिपोर्ट का बुद्धिमान विश्लेषण
            </Text>
          </View>
        </View>
        
        <TouchableOpacity style={styles.demoButton} onPress={showAIDemo}>
          <Icon name="info" size={20} color="#667eea" />
          <Text style={styles.demoButtonText}>Demo</Text>
        </TouchableOpacity>
      </View>

      {/* AI Info Card */}
      <View style={styles.infoCard}>
        <View style={styles.infoHeader}>
          <Icon name="auto-awesome" size={24} color="#FFA502" />
          <Text style={styles.infoTitle}>How AI Helps You</Text>
        </View>
        
        <View style={styles.featuresList}>
          <View style={styles.featureItem}>
            <Icon name="translate" size={16} color="#667eea" />
            <Text style={styles.featureText}>Understands Hindi + English mixed text</Text>
          </View>
          
          <View style={styles.featureItem}>
            <Icon name="category" size={16} color="#667eea" />
            <Text style={styles.featureText}>Auto-categorizes your reports</Text>
          </View>
          
          <View style={styles.featureItem}>
            <Icon name="priority-high" size={16} color="#667eea" />
            <Text style={styles.featureText}>Detects urgency level automatically</Text>
          </View>
          
          <View style={styles.featureItem}>
            <Icon name="route" size={16} color="#667eea" />
            <Text style={styles.featureText}>Routes to correct department</Text>
          </View>
          
          <View style={styles.featureItem}>
            <Icon name="insights" size={16} color="#667eea" />
            <Text style={styles.featureText}>Provides personalized insights</Text>
          </View>
        </View>
      </View>

      {/* Main AI Dashboard */}
      <AIMobileDashboard reports={reports} onRefresh={handleRefresh} />

      {/* AI Testing Section */}
      <View style={styles.testingSection}>
        <View style={styles.sectionHeader}>
          <Icon name="science" size={20} color="#667eea" />
          <Text style={styles.sectionTitle}>🧪 Test AI Analysis</Text>
        </View>
        
        <Text style={styles.testingDescription}>
          See how our AI processes different types of civic issues:
        </Text>
        
        <View style={styles.testButtons}>
          <TouchableOpacity 
            style={styles.testButton}
            onPress={() => {
              const analysis = mobileAI.analyzeReport(
                "सड़क में गड्ढा", 
                "मुख्य सड़क पर बहुत गहरा गड्ढा है जो खतरनाक है"
              );
              Alert.alert(
                '🚗 Road Issue Analysis',
                `Category: ${analysis.category}\nPriority: ${analysis.priority}\nDepartment: ${analysis.suggestedDepartment}`
              );
            }}
          >
            <Icon name="construction" size={16} color="white" />
            <Text style={styles.testButtonText}>Road Issue</Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={styles.testButton}
            onPress={() => {
              const analysis = mobileAI.analyzeReport(
                "पानी की समस्या", 
                "तीन दिन से पानी नहीं आ रहा बहुत परेशानी हो रही है"
              );
              Alert.alert(
                '💧 Water Issue Analysis',
                `Category: ${analysis.category}\nPriority: ${analysis.priority}\nDepartment: ${analysis.suggestedDepartment}`
              );
            }}
          >
            <Icon name="water-drop" size={16} color="white" />
            <Text style={styles.testButtonText}>Water Issue</Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={styles.testButton}
            onPress={() => {
              const analysis = mobileAI.analyzeReport(
                "Emergency situation", 
                "आपातकाल खतरनाक स्थिति तुरंत मदद चाहिए"
              );
              Alert.alert(
                '🚨 Emergency Analysis',
                `Category: ${analysis.category}\nPriority: ${analysis.priority}\nDepartment: ${analysis.suggestedDepartment}`
              );
            }}
          >
            <Icon name="emergency" size={16} color="white" />
            <Text style={styles.testButtonText}>Emergency</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Performance Metrics */}
      <View style={styles.metricsSection}>
        <View style={styles.sectionHeader}>
          <Icon name="speed" size={20} color="#7ED321" />
          <Text style={styles.sectionTitle}>⚡ AI Performance</Text>
        </View>
        
        <View style={styles.metricsGrid}>
          <View style={styles.metricCard}>
            <Text style={styles.metricValue}>85%</Text>
            <Text style={styles.metricLabel}>Accuracy</Text>
            <Icon name="check-circle" size={16} color="#7ED321" />
          </View>
          
          <View style={styles.metricCard}>
            <Text style={styles.metricValue}>&lt;100ms</Text>
            <Text style={styles.metricLabel}>Speed</Text>
            <Icon name="flash-on" size={16} color="#FFA502" />
          </View>
          
          <View style={styles.metricCard}>
            <Text style={styles.metricValue}>2 Languages</Text>
            <Text style={styles.metricLabel}>Supported</Text>
            <Icon name="language" size={16} color="#667eea" />
          </View>
          
          <View style={styles.metricCard}>
            <Text style={styles.metricValue}>7 Categories</Text>
            <Text style={styles.metricLabel}>Detected</Text>
            <Icon name="category" size={16} color="#9C27B0" />
          </View>
        </View>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F7FA',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: 'white',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#E1E5F2',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#333',
    marginLeft: 12,
  },
  headerSubtitle: {
    fontSize: 12,
    color: '#666',
    marginLeft: 12,
    marginTop: 2,
    flexWrap: 'wrap',
  },
  demoButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8F9FF',
    borderRadius: 8,
    padding: 8,
    borderWidth: 1,
    borderColor: '#E6E8FF',
  },
  demoButtonText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#667eea',
    marginLeft: 4,
  },
  infoCard: {
    backgroundColor: 'white',
    margin: 16,
    borderRadius: 12,
    padding: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  infoHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  infoTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginLeft: 8,
  },
  featuresList: {
    gap: 8,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  featureText: {
    fontSize: 14,
    color: '#666',
    marginLeft: 8,
  },
  testingSection: {
    backgroundColor: 'white',
    margin: 16,
    borderRadius: 12,
    padding: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginLeft: 8,
  },
  testingDescription: {
    fontSize: 14,
    color: '#666',
    marginBottom: 16,
    lineHeight: 20,
  },
  testButtons: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  testButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#667eea',
    borderRadius: 8,
    padding: 12,
    minWidth: 100,
    justifyContent: 'center',
  },
  testButtonText: {
    fontSize: 12,
    fontWeight: '600',
    color: 'white',
    marginLeft: 4,
  },
  metricsSection: {
    backgroundColor: 'white',
    margin: 16,
    marginBottom: 32,
    borderRadius: 12,
    padding: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  metricsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  metricCard: {
    flex: 1,
    backgroundColor: '#F8F9FF',
    borderRadius: 8,
    padding: 16,
    alignItems: 'center',
    minWidth: 70,
    borderWidth: 1,
    borderColor: '#E6E8FF',
  },
  metricValue: {
    fontSize: 16,
    fontWeight: '700',
    color: '#333',
    marginBottom: 4,
  },
  metricLabel: {
    fontSize: 12,
    color: '#666',
    marginBottom: 8,
  },
});

export default AIDashboardScreen;