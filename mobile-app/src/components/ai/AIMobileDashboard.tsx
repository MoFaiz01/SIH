import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions,
  RefreshControl,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { useTranslation } from 'react-i18next';
import { mobileAI } from '../../services/aiService';

const { width } = Dimensions.get('window');

interface Report {
  id: string;
  title: string;
  description: string;
  createdAt: string;
  status: string;
}

interface AIMobileDashboardProps {
  reports: Report[];
  onRefresh?: () => void;
}

const AIMobileDashboard: React.FC<AIMobileDashboardProps> = ({ reports, onRefresh }) => {
  const { t } = useTranslation();
  const [insights, setInsights] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    analyzeReports();
  }, [reports]);

  const analyzeReports = () => {
    setIsLoading(true);
    if (reports.length > 0) {
      const trendAnalysis = mobileAI.analyzeTrends(reports);
      setInsights(trendAnalysis);
    }
    setIsLoading(false);
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'critical': return '#FF4757';
      case 'high': return '#FFA502';
      case 'medium': return '#FFD700';
      case 'low': return '#7ED321';
      default: return '#7ED321';
    }
  };

  const getSentimentIcon = (sentiment: string) => {
    switch (sentiment) {
      case 'positive': return 'sentiment-satisfied';
      case 'negative': return 'sentiment-dissatisfied';
      default: return 'sentiment-neutral';
    }
  };

  const getSentimentColor = (sentiment: string) => {
    switch (sentiment) {
      case 'positive': return '#7ED321';
      case 'negative': return '#FF4757';
      default: return '#FFA502';
    }
  };

  const getCategoryIcon = (category: string) => {
    const categoryInfo = mobileAI.getCategoryInfo(category);
    return categoryInfo?.icon || 'category';
  };

  const formatCategoryName = (category: string) => {
    const categoryInfo = mobileAI.getCategoryInfo(category);
    return categoryInfo ? categoryInfo.name : category.replace('_', ' ');
  };

  const formatCategoryNameHindi = (category: string) => {
    const categoryInfo = mobileAI.getCategoryInfo(category);
    return categoryInfo ? categoryInfo.hindiName : category;
  };

  const renderStatsCard = (title: string, subtitle: string, value: number, total: number, color: string, icon: string) => (
    <View style={[styles.statsCard, { borderLeftColor: color }]}>
      <View style={styles.statsHeader}>
        <Icon name={icon} size={24} color={color} />
        <View style={styles.statsContent}>
          <Text style={styles.statsValue}>{value}</Text>
          <Text style={styles.statsTitle}>{title}</Text>
          <Text style={styles.statsSubtitle}>{subtitle}</Text>
        </View>
      </View>
      <View style={styles.progressContainer}>
        <View style={[styles.progressBar, { backgroundColor: color + '20' }]}>
          <View 
            style={[styles.progressFill, { 
              backgroundColor: color, 
              width: `${Math.min((value / total) * 100, 100)}%` 
            }]} 
          />
        </View>
        <Text style={styles.progressText}>{Math.round((value / total) * 100)}%</Text>
      </View>
    </View>
  );

  if (reports.length === 0) {
    return (
      <View style={styles.emptyState}>
        <Icon name="analytics" size={64} color="#667eea" />
        <Text style={styles.emptyTitle}>🤖 AI Insights Coming Soon!</Text>
        <Text style={styles.emptyText}>
          Submit some reports to see personalized AI insights about your civic engagement
        </Text>
        <Text style={styles.emptyTextHindi}>
          अपनी नागरिक भागीदारी के बारे में व्यक्तिगत AI जानकारी देखने के लिए कुछ रिपोर्ट जमा करें
        </Text>
      </View>
    );
  }

  return (
    <ScrollView 
      style={styles.container}
      refreshControl={<RefreshControl refreshing={isLoading} onRefresh={onRefresh} />}
    >
      {/* AI Header */}
      <View style={styles.header}>
        <View style={styles.headerContent}>
          <Icon name="psychology" size={28} color="#667eea" />
          <View>
            <Text style={styles.headerTitle}>🤖 Your AI Insights</Text>
            <Text style={styles.headerSubtitle}>Personal Analytics • व्यक्तिगत विश्लेषण</Text>
          </View>
        </View>
      </View>

      {/* Summary Stats */}
      <View style={styles.summaryContainer}>
        <View style={styles.summaryCard}>
          <Text style={styles.summaryValue}>{reports.length}</Text>
          <Text style={styles.summaryLabel}>Total Reports</Text>
        </View>
        <View style={styles.summaryCard}>
          <Text style={styles.summaryValue}>
            {insights?.priorityDistribution?.critical || 0}
          </Text>
          <Text style={styles.summaryLabel}>Critical Issues</Text>
        </View>
        <View style={styles.summaryCard}>
          <Text style={styles.summaryValue}>
            {Object.keys(insights?.categoryTrends || {}).length}
          </Text>
          <Text style={styles.summaryLabel}>Categories</Text>
        </View>
      </View>

      {/* Category Trends */}
      {insights?.categoryTrends && (
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Icon name="category" size={20} color="#667eea" />
            <Text style={styles.sectionTitle}>📊 Your Report Categories</Text>
          </View>
          {Object.entries(insights.categoryTrends).map(([category, count]: [string, any]) => (
            <View key={category} style={styles.categoryCard}>
              <View style={styles.categoryHeader}>
                <Icon name={getCategoryIcon(category)} size={20} color="#667eea" />
                <View style={styles.categoryInfo}>
                  <Text style={styles.categoryName}>{formatCategoryName(category)}</Text>
                  <Text style={styles.categoryNameHindi}>{formatCategoryNameHindi(category)}</Text>
                </View>
                <View style={styles.categoryCount}>
                  <Text style={styles.countNumber}>{count}</Text>
                  <Text style={styles.countLabel}>reports</Text>
                </View>
              </View>
              <View style={styles.categoryProgress}>
                <View style={styles.categoryProgressBar}>
                  <View 
                    style={[styles.categoryProgressFill, { 
                      width: `${(count / reports.length) * 100}%` 
                    }]} 
                  />
                </View>
              </View>
            </View>
          ))}
        </View>
      )}

      {/* Priority Distribution */}
      {insights?.priorityDistribution && (
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Icon name="priority-high" size={20} color="#FFA502" />
            <Text style={styles.sectionTitle}>⚠️ Priority Distribution</Text>
          </View>
          <View style={styles.priorityGrid}>
            {Object.entries(insights.priorityDistribution).map(([priority, count]: [string, any]) => (
              renderStatsCard(
                priority.charAt(0).toUpperCase() + priority.slice(1),
                'Priority Level',
                count,
                reports.length,
                getPriorityColor(priority),
                'priority-high'
              )
            ))}
          </View>
        </View>
      )}

      {/* Sentiment Analysis */}
      {insights?.sentimentTrends && (
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Icon name="sentiment-satisfied" size={20} color="#7ED321" />
            <Text style={styles.sectionTitle}>😊 Sentiment Analysis</Text>
          </View>
          <View style={styles.sentimentRow}>
            {Object.entries(insights.sentimentTrends).map(([sentiment, count]: [string, any]) => (
              <View key={sentiment} style={styles.sentimentCard}>
                <Icon 
                  name={getSentimentIcon(sentiment)} 
                  size={32} 
                  color={getSentimentColor(sentiment)} 
                />
                <Text style={styles.sentimentCount}>{count}</Text>
                <Text style={styles.sentimentLabel}>{sentiment}</Text>
              </View>
            ))}
          </View>
        </View>
      )}

      {/* AI Recommendations */}
      {insights?.recommendations && insights.recommendations.length > 0 && (
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Icon name="lightbulb" size={20} color="#FFA502" />
            <Text style={styles.sectionTitle}>💡 AI Recommendations</Text>
          </View>
          {insights.recommendations.map((recommendation: string, index: number) => (
            <View key={index} style={styles.recommendationCard}>
              <Text style={styles.recommendationText}>{recommendation}</Text>
            </View>
          ))}
        </View>
      )}

      {/* AI Tips for Better Reporting */}
      <View style={styles.tipsSection}>
        <View style={styles.sectionHeader}>
          <Icon name="tips-and-updates" size={20} color="#667eea" />
          <Text style={styles.sectionTitle}>🚀 Tips for Better Reports</Text>
        </View>
        <View style={styles.tipCard}>
          <Text style={styles.tipText}>📍 Include exact location for faster resolution</Text>
        </View>
        <View style={styles.tipCard}>
          <Text style={styles.tipText}>📸 Add clear photos to help authorities understand</Text>
        </View>
        <View style={styles.tipCard}>
          <Text style={styles.tipText}>🗣️ Use voice input in Hindi for easier reporting</Text>
        </View>
        <View style={styles.tipCard}>
          <Text style={styles.tipText}>⏰ Report urgent issues immediately for priority handling</Text>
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
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#333',
    marginLeft: 12,
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#666',
    marginLeft: 12,
    marginTop: 2,
  },
  summaryContainer: {
    flexDirection: 'row',
    padding: 16,
    gap: 12,
  },
  summaryCard: {
    flex: 1,
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  summaryValue: {
    fontSize: 24,
    fontWeight: '700',
    color: '#667eea',
  },
  summaryLabel: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
    textAlign: 'center',
  },
  section: {
    backgroundColor: 'white',
    margin: 16,
    marginTop: 0,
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
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginLeft: 8,
  },
  categoryCard: {
    backgroundColor: '#F8F9FF',
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
  },
  categoryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  categoryInfo: {
    flex: 1,
    marginLeft: 12,
  },
  categoryName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },
  categoryNameHindi: {
    fontSize: 12,
    color: '#666',
    marginTop: 2,
  },
  categoryCount: {
    alignItems: 'center',
  },
  countNumber: {
    fontSize: 16,
    fontWeight: '700',
    color: '#667eea',
  },
  countLabel: {
    fontSize: 10,
    color: '#666',
  },
  categoryProgress: {
    height: 4,
    backgroundColor: '#E1E5F2',
    borderRadius: 2,
  },
  categoryProgressBar: {
    height: '100%',
    backgroundColor: '#E1E5F2',
    borderRadius: 2,
  },
  categoryProgressFill: {
    height: '100%',
    backgroundColor: '#667eea',
    borderRadius: 2,
  },
  priorityGrid: {
    gap: 12,
  },
  statsCard: {
    backgroundColor: '#F8F9FF',
    borderRadius: 8,
    padding: 12,
    marginBottom: 8,
    borderLeftWidth: 4,
  },
  statsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  statsContent: {
    marginLeft: 12,
    flex: 1,
  },
  statsValue: {
    fontSize: 20,
    fontWeight: '700',
    color: '#333',
  },
  statsTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },
  statsSubtitle: {
    fontSize: 12,
    color: '#666',
  },
  progressContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  progressBar: {
    flex: 1,
    height: 4,
    borderRadius: 2,
  },
  progressFill: {
    height: '100%',
    borderRadius: 2,
  },
  progressText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#666',
    minWidth: 30,
  },
  sentimentRow: {
    flexDirection: 'row',
    gap: 12,
  },
  sentimentCard: {
    flex: 1,
    backgroundColor: '#F8F9FF',
    borderRadius: 8,
    padding: 16,
    alignItems: 'center',
  },
  sentimentCount: {
    fontSize: 18,
    fontWeight: '700',
    color: '#333',
    marginTop: 8,
  },
  sentimentLabel: {
    fontSize: 12,
    color: '#666',
    textTransform: 'capitalize',
  },
  recommendationCard: {
    backgroundColor: '#FFF9E6',
    borderRadius: 8,
    padding: 12,
    marginBottom: 8,
    borderLeftWidth: 4,
    borderLeftColor: '#FFA502',
  },
  recommendationText: {
    fontSize: 14,
    color: '#D48806',
    lineHeight: 20,
  },
  tipsSection: {
    backgroundColor: 'white',
    margin: 16,
    marginTop: 0,
    borderRadius: 12,
    padding: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    marginBottom: 32,
  },
  tipCard: {
    backgroundColor: '#F0F8FF',
    borderRadius: 6,
    padding: 10,
    marginBottom: 8,
    borderLeftWidth: 3,
    borderLeftColor: '#667eea',
  },
  tipText: {
    fontSize: 13,
    color: '#4A5568',
    lineHeight: 18,
  },
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
    backgroundColor: '#F5F7FA',
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#333',
    marginTop: 16,
    textAlign: 'center',
  },
  emptyText: {
    fontSize: 16,
    color: '#666',
    marginTop: 8,
    textAlign: 'center',
    lineHeight: 24,
  },
  emptyTextHindi: {
    fontSize: 14,
    color: '#888',
    marginTop: 8,
    textAlign: 'center',
    lineHeight: 22,
  },
});

export default AIMobileDashboard;