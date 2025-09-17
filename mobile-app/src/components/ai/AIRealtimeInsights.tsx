import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
  Dimensions,
  ViewStyle,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { useTranslation } from 'react-i18next';
import { mobileAI } from '../../services/aiService';

const { width } = Dimensions.get('window');

interface AISuggestion {
  category: string;
  confidence: number;
  icon: string;
}

interface AIRealtimeInsightsProps {
  text: string;
  onCategorySelect?: (category: string) => void;
  style?: ViewStyle;
}

const AIRealtimeInsights: React.FC<AIRealtimeInsightsProps> = ({
  text,
  onCategorySelect,
  style,
}) => {
  const { t } = useTranslation();
  const [suggestions, setSuggestions] = useState<AISuggestion[]>([]);
  const [priority, setPriority] = useState<string>('low');
  const [sentiment, setSentiment] = useState<string>('neutral');
  const [isVisible, setIsVisible] = useState(false);
  const [fadeAnim] = useState(new Animated.Value(0));

  useEffect(() => {
    if (text.trim().length > 10) {
      const insights = mobileAI.getSuggestionsAsYouType(text);
      setSuggestions(insights.suggestedCategories);
      setPriority(insights.detectedPriority);
      setSentiment(insights.sentiment);
      
      if (insights.suggestedCategories.length > 0) {
        setIsVisible(true);
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }).start();
      }
    } else {
      setIsVisible(false);
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 200,
        useNativeDriver: true,
      }).start();
    }
  }, [text]);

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

  const handleCategorySelect = (category: string) => {
    if (onCategorySelect) {
      onCategorySelect(category);
    }
  };

  const formatCategoryName = (category: string) => {
    const categoryInfo = mobileAI.getCategoryInfo(category);
    return categoryInfo ? categoryInfo.name : category.replace('_', ' ');
  };

  const formatCategoryNameHindi = (category: string) => {
    const categoryInfo = mobileAI.getCategoryInfo(category);
    return categoryInfo ? categoryInfo.hindiName : category;
  };

  if (!isVisible) {
    return null;
  }

  return (
    <Animated.View style={[styles.container, style, { opacity: fadeAnim }]}>
      <View style={styles.header}>
        <Icon name="psychology" size={20} color="#667eea" />
        <Text style={styles.headerText}>🤖 AI Smart Analysis</Text>
      </View>

      {/* Category Suggestions */}
      {suggestions.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>📊 Suggested Categories</Text>
          {suggestions.map((suggestion, index) => (
            <TouchableOpacity
              key={index}
              style={styles.categoryItem}
              onPress={() => handleCategorySelect(suggestion.category)}
              activeOpacity={0.7}
            >
              <View style={styles.categoryContent}>
                <Icon name={suggestion.icon} size={20} color="#667eea" />
                <View style={styles.categoryText}>
                  <Text style={styles.categoryName}>
                    {formatCategoryName(suggestion.category)}
                  </Text>
                  <Text style={styles.categoryNameHindi}>
                    {formatCategoryNameHindi(suggestion.category)}
                  </Text>
                </View>
                <View style={styles.confidenceContainer}>
                  <View style={[styles.confidenceBar, { width: suggestion.confidence * 60 }]} />
                  <Text style={styles.confidenceText}>
                    {Math.round(suggestion.confidence * 100)}%
                  </Text>
                </View>
              </View>
            </TouchableOpacity>
          ))}
        </View>
      )}

      {/* Priority & Sentiment */}
      <View style={styles.metricsRow}>
        <View style={styles.metricItem}>
          <View style={styles.metricHeader}>
            <Icon name="priority-high" size={16} color={getPriorityColor(priority)} />
            <Text style={styles.metricLabel}>Priority</Text>
          </View>
          <View style={[styles.priorityBadge, { backgroundColor: getPriorityColor(priority) + '20', borderColor: getPriorityColor(priority) }]}>
            <Text style={[styles.priorityText, { color: getPriorityColor(priority) }]}>
              {priority.toUpperCase()}
            </Text>
          </View>
        </View>

        <View style={styles.metricItem}>
          <View style={styles.metricHeader}>
            <Icon name={getSentimentIcon(sentiment)} size={16} color={getSentimentColor(sentiment)} />
            <Text style={styles.metricLabel}>Sentiment</Text>
          </View>
          <View style={[styles.sentimentBadge, { backgroundColor: getSentimentColor(sentiment) + '20', borderColor: getSentimentColor(sentiment) }]}>
            <Text style={[styles.sentimentText, { color: getSentimentColor(sentiment) }]}>
              {sentiment.toUpperCase()}
            </Text>
          </View>
        </View>
      </View>

      {/* AI Tips */}
      <View style={styles.tipContainer}>
        <Icon name="lightbulb-outline" size={14} color="#FFA502" />
        <Text style={styles.tipText}>
          💡 Keep typing for better AI analysis. Include location details!
        </Text>
      </View>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#F8F9FF',
    borderRadius: 12,
    margin: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E6E8FF',
    elevation: 2,
    shadowColor: '#667eea',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  headerText: {
    marginLeft: 8,
    fontSize: 16,
    fontWeight: '600',
    color: '#667eea',
  },
  section: {
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  categoryItem: {
    backgroundColor: 'white',
    borderRadius: 8,
    padding: 12,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#E1E5F2',
  },
  categoryContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  categoryText: {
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
  confidenceContainer: {
    alignItems: 'center',
    minWidth: 60,
  },
  confidenceBar: {
    height: 4,
    backgroundColor: '#667eea',
    borderRadius: 2,
    marginBottom: 2,
  },
  confidenceText: {
    fontSize: 10,
    color: '#667eea',
    fontWeight: '600',
  },
  metricsRow: {
    flexDirection: 'row',
    marginBottom: 12,
  },
  metricItem: {
    flex: 1,
    marginRight: 8,
  },
  metricHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  metricLabel: {
    fontSize: 12,
    color: '#666',
    marginLeft: 4,
  },
  priorityBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    borderWidth: 1,
    alignSelf: 'flex-start',
  },
  priorityText: {
    fontSize: 10,
    fontWeight: '700',
  },
  sentimentBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    borderWidth: 1,
    alignSelf: 'flex-start',
  },
  sentimentText: {
    fontSize: 10,
    fontWeight: '700',
  },
  tipContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF9E6',
    padding: 8,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#FFE58F',
  },
  tipText: {
    fontSize: 11,
    color: '#D48806',
    marginLeft: 6,
    flex: 1,
  },
});

export default AIRealtimeInsights;