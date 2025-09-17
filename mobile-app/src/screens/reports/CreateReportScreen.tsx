import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Platform,
  KeyboardAvoidingView,
  ActivityIndicator,
} from 'react-native';
import { launchImageLibrary, launchCamera, ImagePickerResponse } from 'react-native-image-picker';
import Geolocation from '@react-native-community/geolocation';
import Voice from '@react-native-voice/voice';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { useTranslation } from 'react-i18next';
import Toast from 'react-native-toast-message';

// AI Components
import AIRealtimeInsights from '../../components/ai/AIRealtimeInsights';
import { mobileAI } from '../../services/aiService';

interface FormData {
  title: string;
  description: string;
  category: string;
  location: {
    latitude: number;
    longitude: number;
  } | null;
  images: string[];
}

const CreateReportScreen: React.FC = () => {
  const { t } = useTranslation();
  const [formData, setFormData] = useState<FormData>({
    title: '',
    description: '',
    category: '',
    location: null,
    images: [],
  });
  
  const [isLoading, setIsLoading] = useState(false);
  const [isVoiceRecording, setIsVoiceRecording] = useState(false);
  const [voiceResults, setVoiceResults] = useState<string[]>([]);
  const [aiAnalysis, setAiAnalysis] = useState<any>(null);
  const [showAIInsights, setShowAIInsights] = useState(false);
  
  const titleRef = useRef<TextInput>(null);
  const descriptionRef = useRef<TextInput>(null);

  useEffect(() => {
    Voice.onSpeechStart = onSpeechStart;
    Voice.onSpeechRecognized = onSpeechRecognized;
    Voice.onSpeechEnd = onSpeechEnd;
    Voice.onSpeechError = onSpeechError;
    Voice.onSpeechResults = onSpeechResults;
    Voice.onSpeechPartialResults = onSpeechPartialResults;

    return () => {
      Voice.destroy().then(Voice.removeAllListeners);
    };
  }, []);

  useEffect(() => {
    // Show AI insights when user types enough text
    const fullText = `${formData.title} ${formData.description}`.trim();
    if (fullText.length > 10) {
      setShowAIInsights(true);
      const analysis = mobileAI.analyzeReport(formData.title, formData.description);
      setAiAnalysis(analysis);
    } else {
      setShowAIInsights(false);
      setAiAnalysis(null);
    }
  }, [formData.title, formData.description]);

  const onSpeechStart = (e: any) => {
    console.log('onSpeechStart: ', e);
    setIsVoiceRecording(true);
  };

  const onSpeechRecognized = (e: any) => {
    console.log('onSpeechRecognized: ', e);
  };

  const onSpeechEnd = (e: any) => {
    console.log('onSpeechEnd: ', e);
    setIsVoiceRecording(false);
  };

  const onSpeechError = (e: any) => {
    console.log('onSpeechError: ', e);
    setIsVoiceRecording(false);
    Toast.show({
      type: 'error',
      text1: 'Voice Recognition Error',
      text2: 'Please try again',
    });
  };

  const onSpeechResults = (e: any) => {
    console.log('onSpeechResults: ', e);
    setVoiceResults(e.value);
    if (e.value && e.value.length > 0) {
      const voiceText = e.value[0];
      
      // Process with AI
      const voiceAnalysis = mobileAI.processVoiceInput(voiceText, 'hi');
      
      // Auto-fill form with AI-processed voice input
      setFormData(prev => ({
        ...prev,
        title: voiceAnalysis.formattedTitle,
        description: voiceText,
        category: voiceAnalysis.analysis.category,
      }));
      
      setAiAnalysis(voiceAnalysis.analysis);
      
      Toast.show({
        type: 'success',
        text1: '🎤 Voice Input Processed with AI!',
        text2: `Detected: ${voiceAnalysis.analysis.category} (${voiceAnalysis.analysis.priority} priority)`,
      });
    }
  };

  const onSpeechPartialResults = (e: any) => {
    console.log('onSpeechPartialResults: ', e);
    setVoiceResults(e.value);
  };

  const startVoiceRecording = async () => {
    try {
      await Voice.start('hi-IN'); // Hindi voice recognition
      setIsVoiceRecording(true);
      Toast.show({
        type: 'info',
        text1: '🎤 Listening...',
        text2: 'Speak in Hindi or English',
      });
    } catch (e) {
      console.error(e);
    }
  };

  const stopVoiceRecording = async () => {
    try {
      await Voice.stop();
      setIsVoiceRecording(false);
    } catch (e) {
      console.error(e);
    }
  };

  const getCurrentLocation = () => {
    setIsLoading(true);
    Geolocation.getCurrentPosition(
      (position) => {
        setFormData(prev => ({
          ...prev,
          location: {
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
          },
        }));
        setIsLoading(false);
        Toast.show({
          type: 'success',
          text1: '📍 Location Added',
          text2: 'GPS coordinates captured successfully',
        });
      },
      (error) => {
        console.log(error);
        setIsLoading(false);
        Toast.show({
          type: 'error',
          text1: 'Location Error',
          text2: 'Unable to get your location',
        });
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 10000 }
    );
  };

  const selectImage = () => {
    Alert.alert(
      'Select Image',
      'Choose an option',
      [
        { text: 'Camera', onPress: openCamera },
        { text: 'Gallery', onPress: openGallery },
        { text: 'Cancel', style: 'cancel' },
      ],
      { cancelable: true }
    );
  };

  const openCamera = () => {
    launchCamera({ mediaType: 'photo', quality: 0.8 }, handleImageResponse);
  };

  const openGallery = () => {
    launchImageLibrary({ mediaType: 'photo', quality: 0.8 }, handleImageResponse);
  };

  const handleImageResponse = (response: ImagePickerResponse) => {
    if (response.assets && response.assets.length > 0) {
      const imageUri = response.assets[0].uri;
      if (imageUri) {
        setFormData(prev => ({
          ...prev,
          images: [...prev.images, imageUri],
        }));
        Toast.show({
          type: 'success',
          text1: '📸 Photo Added',
          text2: 'Image attached to your report',
        });
      }
    }
  };

  const handleCategorySelect = (category: string) => {
    setFormData(prev => ({ ...prev, category }));
    const categoryInfo = mobileAI.getCategoryInfo(category);
    if (categoryInfo) {
      Toast.show({
        type: 'success',
        text1: '✅ Category Selected',
        text2: `${categoryInfo.name} - ${categoryInfo.department}`,
      });
    }
  };

  const validateForm = (): boolean => {
    if (!formData.title.trim()) {
      Toast.show({
        type: 'error',
        text1: 'Validation Error',
        text2: 'Please enter a title for your report',
      });
      titleRef.current?.focus();
      return false;
    }

    if (!formData.description.trim()) {
      Toast.show({
        type: 'error',
        text1: 'Validation Error',
        text2: 'Please provide a description of the issue',
      });
      descriptionRef.current?.focus();
      return false;
    }

    if (!formData.location) {
      Toast.show({
        type: 'error',
        text1: 'Location Required',
        text2: 'Please add your current location',
      });
      return false;
    }

    return true;
  };

  const submitReport = async () => {
    if (!validateForm()) return;

    setIsLoading(true);
    
    try {
      // Prepare report data with AI analysis
      const reportData = {
        ...formData,
        aiAnalysis,
        timestamp: new Date().toISOString(),
      };

      // TODO: Submit to API
      console.log('Submitting report:', reportData);
      
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      Toast.show({
        type: 'success',
        text1: '🎉 Report Submitted Successfully!',
        text2: aiAnalysis ? `Routed to: ${aiAnalysis.suggestedDepartment}` : 'Report sent for processing',
      });
      
      // Reset form
      setFormData({
        title: '',
        description: '',
        category: '',
        location: null,
        images: [],
      });
      setAiAnalysis(null);
      
    } catch (error) {
      console.error('Submit error:', error);
      Toast.show({
        type: 'error',
        text1: 'Submission Failed',
        text2: 'Please try again later',
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView 
      style={styles.container} 
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView style={styles.scrollContainer} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <Icon name="report" size={28} color="#667eea" />
          <View>
            <Text style={styles.headerTitle}>📝 Create New Report</Text>
            <Text style={styles.headerSubtitle}>Report civic issues with AI assistance</Text>
          </View>
        </View>

        {/* AI-Powered Voice Input */}
        <View style={styles.voiceSection}>
          <Text style={styles.sectionTitle}>🎤 Voice Input (AI-Powered)</Text>
          <TouchableOpacity 
            style={[styles.voiceButton, isVoiceRecording && styles.voiceButtonActive]} 
            onPress={isVoiceRecording ? stopVoiceRecording : startVoiceRecording}
            disabled={isLoading}
          >
            <Icon 
              name={isVoiceRecording ? 'stop' : 'mic'} 
              size={24} 
              color={isVoiceRecording ? '#FF4757' : '#667eea'} 
            />
            <Text style={[styles.voiceButtonText, isVoiceRecording && styles.voiceButtonTextActive]}>
              {isVoiceRecording ? 'Stop Recording' : 'Start Voice Input'}
            </Text>
          </TouchableOpacity>
          
          {voiceResults.length > 0 && (
            <View style={styles.voiceResults}>
              <Text style={styles.voiceResultsText}>{voiceResults[0]}</Text>
            </View>
          )}
        </View>

        {/* Title Input */}
        <View style={styles.inputSection}>
          <Text style={styles.inputLabel}>📝 Issue Title</Text>
          <TextInput
            ref={titleRef}
            style={styles.textInput}
            placeholder="Brief description of the issue..."
            value={formData.title}
            onChangeText={(text) => setFormData(prev => ({ ...prev, title: text }))}
            multiline={false}
            maxLength={100}
          />
        </View>

        {/* Description Input */}
        <View style={styles.inputSection}>
          <Text style={styles.inputLabel}>📄 Detailed Description</Text>
          <TextInput
            ref={descriptionRef}
            style={[styles.textInput, styles.textArea]}
            placeholder="Provide detailed information about the issue, location details, urgency level..."
            value={formData.description}
            onChangeText={(text) => setFormData(prev => ({ ...prev, description: text }))}
            multiline={true}
            numberOfLines={6}
            textAlignVertical="top"
          />
        </View>

        {/* AI Real-time Insights */}
        {showAIInsights && (
          <AIRealtimeInsights 
            text={`${formData.title} ${formData.description}`}
            onCategorySelect={handleCategorySelect}
          />
        )}

        {/* Action Buttons */}
        <View style={styles.actionSection}>
          <TouchableOpacity style={styles.actionButton} onPress={getCurrentLocation} disabled={isLoading}>
            <Icon name="my-location" size={20} color="#667eea" />
            <Text style={styles.actionButtonText}>
              {formData.location ? '✅ Location Added' : '📍 Add Location'}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.actionButton} onPress={selectImage}>
            <Icon name="photo-camera" size={20} color="#667eea" />
            <Text style={styles.actionButtonText}>
              📸 Add Photos ({formData.images.length})
            </Text>
          </TouchableOpacity>
        </View>

        {/* Submit Button */}
        <TouchableOpacity 
          style={[styles.submitButton, isLoading && styles.submitButtonDisabled]} 
          onPress={submitReport}
          disabled={isLoading}
        >
          {isLoading ? (
            <ActivityIndicator color="white" size="small" />
          ) : (
            <Icon name="send" size={20} color="white" />
          )}
          <Text style={styles.submitButtonText}>
            {isLoading ? 'Submitting Report...' : '🚀 Submit Report with AI'}
          </Text>
        </TouchableOpacity>

        {/* AI Analysis Summary */}
        {aiAnalysis && (
          <View style={styles.aiSummary}>
            <View style={styles.aiSummaryHeader}>
              <Icon name="psychology" size={20} color="#667eea" />
              <Text style={styles.aiSummaryTitle}>🤖 AI Analysis Summary</Text>
            </View>
            <Text style={styles.aiSummaryText}>Category: {aiAnalysis.category.replace('_', ' ')}</Text>
            <Text style={styles.aiSummaryText}>Priority: {aiAnalysis.priority.toUpperCase()}</Text>
            <Text style={styles.aiSummaryText}>Department: {aiAnalysis.suggestedDepartment}</Text>
            <Text style={styles.aiSummaryText}>Estimated Resolution: {aiAnalysis.estimatedResolutionDays} days</Text>
          </View>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F7FA',
  },
  scrollContainer: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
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
  headerTitle: {
    fontSize: 18,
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
  voiceSection: {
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
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 12,
  },
  voiceButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F8F9FF',
    borderRadius: 8,
    padding: 16,
    borderWidth: 2,
    borderColor: '#E6E8FF',
  },
  voiceButtonActive: {
    backgroundColor: '#FFE6E6',
    borderColor: '#FFCCCC',
  },
  voiceButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#667eea',
    marginLeft: 8,
  },
  voiceButtonTextActive: {
    color: '#FF4757',
  },
  voiceResults: {
    backgroundColor: '#F0F8FF',
    borderRadius: 8,
    padding: 12,
    marginTop: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#667eea',
  },
  voiceResultsText: {
    fontSize: 14,
    color: '#333',
    lineHeight: 20,
  },
  inputSection: {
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
  inputLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  textInput: {
    borderWidth: 1,
    borderColor: '#E1E5F2',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    color: '#333',
    backgroundColor: '#FAFBFF',
  },
  textArea: {
    height: 120,
    textAlignVertical: 'top',
  },
  actionSection: {
    flexDirection: 'row',
    margin: 16,
    marginTop: 0,
    gap: 12,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  actionButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#667eea',
    marginLeft: 8,
  },
  submitButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#667eea',
    borderRadius: 12,
    padding: 18,
    margin: 16,
    elevation: 4,
    shadowColor: '#667eea',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  submitButtonDisabled: {
    backgroundColor: '#CCCCCC',
    shadowOpacity: 0,
    elevation: 0,
  },
  submitButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: 'white',
    marginLeft: 8,
  },
  aiSummary: {
    backgroundColor: 'white',
    margin: 16,
    borderRadius: 12,
    padding: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    marginBottom: 32,
  },
  aiSummaryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  aiSummaryTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginLeft: 8,
  },
  aiSummaryText: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
    lineHeight: 20,
  },
});

export default CreateReportScreen;
