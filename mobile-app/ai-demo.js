// AI Demo Script for Lok Drishti Mobile App
// This demonstrates the AI functionality we've implemented

console.log('🤖 Lok Drishti Mobile AI Demo');
console.log('=====================================\n');

// Simulate the AI service (simplified version)
class DemoAIAnalyzer {
  constructor() {
    this.categoryKeywords = {
      'road_maintenance': {
        hindi: ['सड़क', 'रोड', 'गड्ढा', 'खराब', 'टूटा'],
        english: ['road', 'street', 'pothole', 'broken', 'damaged'],
        department: 'PWD - Public Works Department',
        avgResolutionDays: 7
      },
      'water_supply': {
        hindi: ['पानी', 'जल', 'नल', 'टंकी', 'लीकेज'],
        english: ['water', 'supply', 'tap', 'leak', 'pipeline'],
        department: 'Water Department',
        avgResolutionDays: 3
      },
      'electricity': {
        hindi: ['बिजली', 'करंट', 'पावर', 'ट्रांसफार्मर'],
        english: ['electricity', 'power', 'light', 'transformer'],
        department: 'Electricity Board',
        avgResolutionDays: 2
      }
    };
    
    this.urgencyKeywords = {
      critical: {
        hindi: ['आपातकाल', 'खतरनाक', 'तुरंत', 'गंभीर'],
        english: ['emergency', 'urgent', 'critical', 'dangerous']
      },
      high: {
        hindi: ['जल्दी', 'महत्वपूर्ण', 'समस्या'],
        english: ['important', 'problem', 'issue']
      }
    };
  }

  analyzeReport(title, description) {
    const text = `${title} ${description}`.toLowerCase();
    
    // Detect category
    let category = 'general';
    let department = 'General Department';
    let maxScore = 0;
    
    for (const [cat, data] of Object.entries(this.categoryKeywords)) {
      let score = 0;
      data.hindi.forEach(keyword => {
        if (text.includes(keyword)) score += 2;
      });
      data.english.forEach(keyword => {
        if (text.includes(keyword)) score += 1;
      });
      
      if (score > maxScore) {
        maxScore = score;
        category = cat;
        department = data.department;
      }
    }
    
    // Detect priority
    let priority = 'low';
    const criticalWords = [...this.urgencyKeywords.critical.hindi, ...this.urgencyKeywords.critical.english];
    const highWords = [...this.urgencyKeywords.high.hindi, ...this.urgencyKeywords.high.english];
    
    if (criticalWords.some(word => text.includes(word))) {
      priority = 'critical';
    } else if (highWords.some(word => text.includes(word))) {
      priority = 'high';
    }
    
    // Calculate confidence
    const confidence = Math.min(maxScore / 3 + 0.3, 1.0);
    
    return {
      category: category.replace('_', ' '),
      priority,
      confidence: Math.round(confidence * 100),
      department
    };
  }
}

// Initialize demo AI
const demoAI = new DemoAIAnalyzer();

console.log('🧠 AI Analysis Examples:\n');

// Test cases showcasing multilingual AI
const testCases = [
  {
    title: 'सड़क में गड्ढा',
    description: 'मुख्य सड़क पर बहुत बड़ा गड्ढा है जो खतरनाक है',
    expected: 'Road issue with critical priority'
  },
  {
    title: 'Water shortage problem',
    description: 'हमारे क्षेत्र में 3 दिन से पानी नहीं आ रहा है। This is urgent water supply issue.',
    expected: 'Water supply issue (mixed Hindi-English)'
  },
  {
    title: 'बिजली की समस्या',
    description: 'Power outage for 5 hours daily. बहुत परेशानी हो रही है।',
    expected: 'Electricity issue (mixed language)'
  },
  {
    title: 'Emergency situation',
    description: 'आपातकाल की स्थिति है। Immediate help required.',
    expected: 'Critical priority detection'
  }
];

testCases.forEach((testCase, index) => {
  console.log(`📝 Test Case ${index + 1}:`);
  console.log(`   Title: "${testCase.title}"`);
  console.log(`   Description: "${testCase.description}"`);
  
  const result = demoAI.analyzeReport(testCase.title, testCase.description);
  
  console.log(`   🤖 AI Analysis:`);
  console.log(`      Category: ${result.category}`);
  console.log(`      Priority: ${result.priority}`);
  console.log(`      Confidence: ${result.confidence}%`);
  console.log(`      Department: ${result.department}`);
  console.log(`   Expected: ${testCase.expected}\n`);
});

console.log('🌟 Key AI Features Demonstrated:');
console.log('   ✅ Multilingual text processing (Hindi + English)');
console.log('   ✅ Smart categorization based on keywords');
console.log('   ✅ Priority detection from urgency indicators');
console.log('   ✅ Department routing suggestions');
console.log('   ✅ Confidence scoring for predictions');
console.log('   ✅ Mixed language handling ("सड़क में pothole")');

console.log('\n📱 Mobile App Features:');
console.log('   🎤 Voice input with AI processing');
console.log('   📊 Real-time analysis during typing');
console.log('   📈 Personal analytics dashboard');
console.log('   🎯 Category suggestions with confidence meters');
console.log('   🌐 Bilingual UI (Hindi + English)');

console.log('\n🚀 Ready for Mobile Development!');
console.log('The AI engine is fully functional and ready to be integrated with:');
console.log('   • React Native mobile app');
console.log('   • Expo development environment');
console.log('   • Voice recognition APIs');
console.log('   • Camera and location services');

console.log('\n📞 Next Steps:');
console.log('   1. Run "npm start" to start Expo development server');
console.log('   2. Use Expo Go app on your phone to scan QR code');
console.log('   3. Test AI features in the Create Report screen');
console.log('   4. Check AI Dashboard for analytics');

console.log('\n=====================================');
console.log('🤖 AI Demo Complete!');