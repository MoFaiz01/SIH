// AI Service for Lok Drishti Mobile App
// Provides NLP capabilities for report processing in Hindi and English

interface ReportAnalysis {
  category: string;
  priority: 'low' | 'medium' | 'high' | 'critical';
  sentiment: 'positive' | 'neutral' | 'negative';
  confidence: number;
  keywords: string[];
  suggestedDepartment?: string;
  estimatedResolutionDays?: number;
}

interface CategoryKeywords {
  [key: string]: {
    hindi: string[];
    english: string[];
    department: string;
    avgResolutionDays: number;
    icon: string;
  };
}

interface TrendAnalysis {
  categoryTrends: { [key: string]: number };
  priorityDistribution: { [key: string]: number };
  sentimentTrends: { [key: string]: number };
  recommendations: string[];
}

export class MobileAIReportAnalyzer {
  private categoryKeywords: CategoryKeywords = {
    'road_maintenance': {
      hindi: ['सड़क', 'रोड', 'गड्ढा', 'खराब', 'टूटा', 'डामर', 'पत्थर', 'मरम्मत', 'सड़क का काम', 'पक्की सड़क'],
      english: ['road', 'street', 'pothole', 'broken', 'damaged', 'repair', 'asphalt', 'pavement', 'highway', 'lane'],
      department: 'PWD - Public Works Department',
      avgResolutionDays: 7,
      icon: 'road'
    },
    'water_supply': {
      hindi: ['पानी', 'जल', 'नल', 'टंकी', 'लीकेज', 'सप्लाई', 'कमी', 'गुणवत्ता', 'पाइप', 'बोरवेल'],
      english: ['water', 'supply', 'tap', 'leak', 'pipeline', 'shortage', 'quality', 'tank', 'bore', 'well'],
      department: 'Water Department',
      avgResolutionDays: 3,
      icon: 'water-drop'
    },
    'electricity': {
      hindi: ['बिजली', 'करंट', 'पावर', 'ट्रांसफार्मर', 'बल्ब', 'पोल', 'केबल', 'आउटेज', 'वोल्टेज', 'मीटर'],
      english: ['electricity', 'power', 'light', 'transformer', 'cable', 'outage', 'pole', 'supply', 'voltage', 'meter'],
      department: 'Electricity Board',
      avgResolutionDays: 2,
      icon: 'flash'
    },
    'waste_management': {
      hindi: ['कचरा', 'गंदगी', 'सफाई', 'डस्टबिन', 'गार्बेज', 'स्वच्छता', 'कूड़ा', 'झाड़ू', 'सफाई कर्मचारी'],
      english: ['garbage', 'waste', 'trash', 'cleaning', 'dustbin', 'sanitation', 'disposal', 'sweeping', 'litter'],
      department: 'Sanitation Department',
      avgResolutionDays: 1,
      icon: 'delete'
    },
    'traffic_transport': {
      hindi: ['ट्रैफिक', 'यातायात', 'सिग्नल', 'जाम', 'पार्किंग', 'बस', 'ऑटो', 'चालान', 'नियम'],
      english: ['traffic', 'transport', 'signal', 'jam', 'parking', 'bus', 'auto', 'vehicle', 'challan', 'rules'],
      department: 'Traffic Police',
      avgResolutionDays: 1,
      icon: 'directions-car'
    },
    'healthcare': {
      hindi: ['अस्पताल', 'डॉक्टर', 'दवा', 'इलाज', 'स्वास्थ्य', 'मेडिकल', 'नर्स', 'एम्बुलेंस', 'टीकाकरण'],
      english: ['hospital', 'doctor', 'medicine', 'health', 'medical', 'treatment', 'clinic', 'ambulance', 'vaccination'],
      department: 'Health Department',
      avgResolutionDays: 1,
      icon: 'local-hospital'
    },
    'education': {
      hindi: ['स्कूल', 'शिक्षा', 'शिक्षक', 'बच्चे', 'पाठशाला', 'कॉलेज', 'पुस्तक', 'फीस', 'छात्रवृत्ति'],
      english: ['school', 'education', 'teacher', 'student', 'college', 'book', 'fee', 'scholarship', 'class'],
      department: 'Education Department',
      avgResolutionDays: 5,
      icon: 'school'
    }
  };

  private urgencyKeywords = {
    critical: {
      hindi: ['आपातकाल', 'खतरनाक', 'जरूरी', 'तुरंत', 'गंभीर', 'दुर्घटना', 'जान का खतरा', 'अत्यावश्यक'],
      english: ['emergency', 'urgent', 'critical', 'dangerous', 'accident', 'serious', 'immediate', 'life-threatening']
    },
    high: {
      hindi: ['जल्दी', 'महत्वपूर्ण', 'समस्या', 'परेशानी', 'दिक्कत', 'शिकायत', 'जरूरी'],
      english: ['important', 'problem', 'issue', 'trouble', 'concern', 'quickly', 'complaint', 'urgent']
    },
    medium: {
      hindi: ['ठीक', 'सामान्य', 'देखना', 'चाहिए', 'जांच', 'सुधार'],
      english: ['should', 'need', 'normal', 'general', 'regular', 'check', 'improve']
    }
  };

  private negativeWords = {
    hindi: ['गलत', 'खराब', 'बुरा', 'नाराज', 'परेशान', 'गुस्सा', 'दुखी', 'चिढ़', 'नफरत', 'गंदा'],
    english: ['bad', 'terrible', 'awful', 'angry', 'frustrated', 'disappointed', 'upset', 'horrible', 'disgusting', 'hate']
  };

  private positiveWords = {
    hindi: ['अच्छा', 'बेहतर', 'खुश', 'संतुष्ट', 'धन्यवाद', 'शुक्रिया', 'बढ़िया', 'शानदार', 'प्रशंसा'],
    english: ['good', 'great', 'excellent', 'satisfied', 'happy', 'thank', 'appreciate', 'pleased', 'amazing', 'wonderful']
  };

  /**
   * Analyze a report text for category, priority, and sentiment
   */
  public analyzeReport(title: string, description: string): ReportAnalysis {
    const fullText = `${title} ${description}`.toLowerCase();
    
    // Detect category
    const categoryResult = this.detectCategory(fullText);
    
    // Detect priority/urgency
    const priority = this.detectPriority(fullText);
    
    // Analyze sentiment
    const sentiment = this.analyzeSentiment(fullText);
    
    // Extract keywords
    const keywords = this.extractKeywords(fullText);
    
    // Calculate confidence based on keyword matches
    const confidence = this.calculateConfidence(fullText, categoryResult.category);

    return {
      category: categoryResult.category,
      priority,
      sentiment,
      confidence,
      keywords,
      suggestedDepartment: categoryResult.department,
      estimatedResolutionDays: categoryResult.avgResolutionDays
    };
  }

  /**
   * Get real-time suggestions as user types
   */
  public getSuggestionsAsYouType(text: string): {
    suggestedCategories: Array<{ category: string; confidence: number; icon: string }>;
    detectedPriority: string;
    sentiment: string;
  } {
    const analysis = this.analyzeReport(text, '');
    
    // Get top 3 category suggestions
    const categoryScores: Array<{ category: string; score: number; icon: string }> = [];
    
    for (const [category, data] of Object.entries(this.categoryKeywords)) {
      let score = 0;
      
      data.hindi.forEach(keyword => {
        if (text.toLowerCase().includes(keyword)) score += 2;
      });
      data.english.forEach(keyword => {
        if (text.toLowerCase().includes(keyword)) score += 1;
      });
      
      if (score > 0) {
        categoryScores.push({ category, score, icon: data.icon });
      }
    }
    
    const suggestedCategories = categoryScores
      .sort((a, b) => b.score - a.score)
      .slice(0, 3)
      .map(item => ({
        category: item.category,
        confidence: Math.min(item.score / 5, 1.0),
        icon: item.icon
      }));

    return {
      suggestedCategories,
      detectedPriority: analysis.priority,
      sentiment: analysis.sentiment
    };
  }

  /**
   * Get category information with translated names
   */
  public getCategoryInfo(category: string): {
    name: string;
    hindiName: string;
    department: string;
    icon: string;
    avgResolutionDays: number;
  } | null {
    const categoryData = this.categoryKeywords[category];
    if (!categoryData) return null;

    const categoryNames: { [key: string]: { english: string; hindi: string } } = {
      'road_maintenance': { english: 'Road Maintenance', hindi: 'सड़क रखरखाव' },
      'water_supply': { english: 'Water Supply', hindi: 'जल आपूर्ति' },
      'electricity': { english: 'Electricity', hindi: 'बिजली' },
      'waste_management': { english: 'Waste Management', hindi: 'कचरा प्रबंधन' },
      'traffic_transport': { english: 'Traffic & Transport', hindi: 'ट्रैफिक यातायात' },
      'healthcare': { english: 'Healthcare', hindi: 'स्वास्थ्य सेवा' },
      'education': { english: 'Education', hindi: 'शिक्षा' }
    };

    const names = categoryNames[category] || { english: category, hindi: category };

    return {
      name: names.english,
      hindiName: names.hindi,
      department: categoryData.department,
      icon: categoryData.icon,
      avgResolutionDays: categoryData.avgResolutionDays
    };
  }

  private detectCategory(text: string): { category: string; department: string; avgResolutionDays: number } {
    let maxScore = 0;
    let bestCategory = 'general';
    let bestMatch = this.categoryKeywords['road_maintenance'];

    for (const [category, data] of Object.entries(this.categoryKeywords)) {
      let score = 0;
      
      // Check Hindi keywords
      data.hindi.forEach(keyword => {
        if (text.includes(keyword)) score += 2;
      });
      
      // Check English keywords
      data.english.forEach(keyword => {
        if (text.includes(keyword)) score += 1;
      });
      
      if (score > maxScore) {
        maxScore = score;
        bestCategory = category;
        bestMatch = data;
      }
    }

    return {
      category: bestCategory,
      department: bestMatch.department,
      avgResolutionDays: bestMatch.avgResolutionDays
    };
  }

  private detectPriority(text: string): 'low' | 'medium' | 'high' | 'critical' {
    // Check for critical keywords
    const criticalScore = this.countKeywords(text, this.urgencyKeywords.critical);
    if (criticalScore > 0) return 'critical';
    
    // Check for high priority keywords
    const highScore = this.countKeywords(text, this.urgencyKeywords.high);
    if (highScore > 0) return 'high';
    
    // Check for medium priority keywords
    const mediumScore = this.countKeywords(text, this.urgencyKeywords.medium);
    if (mediumScore > 0) return 'medium';
    
    return 'low';
  }

  private analyzeSentiment(text: string): 'positive' | 'neutral' | 'negative' {
    const negativeScore = this.countKeywords(text, this.negativeWords);
    const positiveScore = this.countKeywords(text, this.positiveWords);
    
    if (negativeScore > positiveScore) return 'negative';
    if (positiveScore > negativeScore) return 'positive';
    return 'neutral';
  }

  private extractKeywords(text: string): string[] {
    const keywords: string[] = [];
    
    // Extract relevant keywords from all categories
    Object.values(this.categoryKeywords).forEach(category => {
      category.hindi.forEach(keyword => {
        if (text.includes(keyword)) keywords.push(keyword);
      });
      category.english.forEach(keyword => {
        if (text.includes(keyword)) keywords.push(keyword);
      });
    });
    
    return Array.from(new Set(keywords)).slice(0, 10);
  }

  private countKeywords(text: string, keywordGroup: { hindi: string[]; english: string[] }): number {
    let count = 0;
    keywordGroup.hindi.forEach(keyword => {
      if (text.includes(keyword)) count++;
    });
    keywordGroup.english.forEach(keyword => {
      if (text.includes(keyword)) count++;
    });
    return count;
  }

  private calculateConfidence(text: string, category: string): number {
    if (!this.categoryKeywords[category]) return 0.5;
    
    const categoryData = this.categoryKeywords[category];
    const totalKeywords = categoryData.hindi.length + categoryData.english.length;
    let matches = 0;
    
    categoryData.hindi.forEach(keyword => {
      if (text.includes(keyword)) matches++;
    });
    categoryData.english.forEach(keyword => {
      if (text.includes(keyword)) matches++;
    });
    
    return Math.min(matches / totalKeywords + 0.3, 1.0);
  }

  /**
   * Get smart suggestions for improving report resolution
   */
  public getSuggestions(analysis: ReportAnalysis): string[] {
    const suggestions: string[] = [];
    
    if (analysis.priority === 'critical') {
      suggestions.push('🚨 High priority - Will be assigned immediately');
      suggestions.push('📞 You may receive a call within 1 hour');
    }
    
    if (analysis.sentiment === 'negative') {
      suggestions.push('😔 We understand your frustration');
      suggestions.push('✅ We will follow up within 24 hours');
    }
    
    if (analysis.confidence < 0.6) {
      suggestions.push('❓ Our AI is not fully confident about the category');
      suggestions.push('📝 Consider adding more specific details');
    }
    
    if (analysis.estimatedResolutionDays && analysis.estimatedResolutionDays > 5) {
      suggestions.push(`⏱️ Estimated ${analysis.estimatedResolutionDays} days for resolution`);
    }
    
    suggestions.push(`🏢 Will be routed to: ${analysis.suggestedDepartment}`);
    
    return suggestions;
  }

  /**
   * Analyze trends in user's reports
   */
  public analyzeTrends(reports: Array<{ title: string; description: string; createdAt: string }>): TrendAnalysis {
    const categoryTrends: { [key: string]: number } = {};
    const priorityDistribution: { [key: string]: number } = {};
    const sentimentTrends: { [key: string]: number } = {};
    
    reports.forEach(report => {
      const analysis = this.analyzeReport(report.title, report.description);
      
      categoryTrends[analysis.category] = (categoryTrends[analysis.category] || 0) + 1;
      priorityDistribution[analysis.priority] = (priorityDistribution[analysis.priority] || 0) + 1;
      sentimentTrends[analysis.sentiment] = (sentimentTrends[analysis.sentiment] || 0) + 1;
    });
    
    const recommendations = this.generatePersonalizedRecommendations(categoryTrends, priorityDistribution);
    
    return {
      categoryTrends,
      priorityDistribution,
      sentimentTrends,
      recommendations
    };
  }

  private generatePersonalizedRecommendations(categories: { [key: string]: number }, priorities: { [key: string]: number }): string[] {
    const recommendations: string[] = [];
    
    // Find most common category
    const topCategory = Object.entries(categories).sort(([,a], [,b]) => b - a)[0];
    if (topCategory) {
      const categoryInfo = this.getCategoryInfo(topCategory[0]);
      if (categoryInfo) {
        recommendations.push(`📊 You mostly report ${categoryInfo.name} issues: ${topCategory[1]} reports`);
      }
    }
    
    // Check for critical reports pattern
    if (priorities.critical && priorities.critical > 2) {
      recommendations.push(`🚨 You've reported ${priorities.critical} critical issues - ensure your safety first!`);
    }
    
    // Positive feedback
    if (categories && Object.keys(categories).length > 0) {
      recommendations.push('🌟 Thank you for being an active citizen and helping improve your community!');
    }
    
    // Tips for better reporting
    recommendations.push('💡 Tip: Include photos and exact location for faster resolution');
    
    return recommendations;
  }

  /**
   * Process voice input with AI
   */
  public processVoiceInput(voiceText: string, language: 'hi' | 'en' = 'hi'): {
    analysis: ReportAnalysis;
    formattedTitle: string;
    suggestions: string[];
  } {
    // Clean and format voice input
    const formattedTitle = this.formatVoiceTitle(voiceText, language);
    
    // Analyze the voice input
    const analysis = this.analyzeReport(formattedTitle, voiceText);
    
    // Get suggestions
    const suggestions = this.getSuggestions(analysis);
    
    return {
      analysis,
      formattedTitle,
      suggestions
    };
  }

  private formatVoiceTitle(text: string, language: 'hi' | 'en'): string {
    // Extract key information for title
    const words = text.split(' ');
    const keyWords = words.slice(0, 6); // Take first 6 words for title
    return keyWords.join(' ').replace(/[।,.!?]/g, ''); // Remove punctuation
  }
}

// Export singleton instance
export const mobileAI = new MobileAIReportAnalyzer();