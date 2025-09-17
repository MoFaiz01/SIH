import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
} from 'react-native';
import Voice from '@react-native-voice/voice';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { useTranslation } from 'react-i18next';

interface VoiceInputProps {
  onResult: (text: string) => void;
  language?: string;
}

const VoiceInput: React.FC<VoiceInputProps> = ({ 
  onResult, 
  language = 'en-US' 
}) => {
  const [isRecording, setIsRecording] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [recognizedText, setRecognizedText] = useState('');
  const { t } = useTranslation();

  useEffect(() => {
    // Set up Voice event listeners
    Voice.onSpeechStart = onSpeechStart;
    Voice.onSpeechEnd = onSpeechEnd;
    Voice.onSpeechError = onSpeechError;
    Voice.onSpeechResults = onSpeechResults;
    Voice.onSpeechPartialResults = onSpeechPartialResults;

    return () => {
      // Cleanup
      Voice.destroy().then(Voice.removeAllListeners);
    };
  }, []);

  const onSpeechStart = () => {
    console.log('Speech started');
    setIsRecording(true);
    setIsLoading(false);
  };

  const onSpeechEnd = () => {
    console.log('Speech ended');
    setIsRecording(false);
    setIsLoading(false);
  };

  const onSpeechError = (error: any) => {
    console.log('Speech error:', error);
    setIsRecording(false);
    setIsLoading(false);
    Alert.alert(
      t('common.error'),
      'Speech recognition failed. Please try again.'
    );
  };

  const onSpeechResults = (results: any) => {
    console.log('Speech results:', results);
    const text = results.value[0];
    setRecognizedText(text);
    onResult(text);
    setIsRecording(false);
    setIsLoading(false);
  };

  const onSpeechPartialResults = (results: any) => {
    console.log('Partial results:', results);
    if (results.value && results.value.length > 0) {
      setRecognizedText(results.value[0]);
    }
  };

  const startRecording = async () => {
    try {
      setIsLoading(true);
      setRecognizedText('');
      await Voice.start(language);
    } catch (error) {
      console.error('Start recording error:', error);
      setIsLoading(false);
      Alert.alert(
        t('common.error'),
        'Failed to start recording. Please check microphone permissions.'
      );
    }
  };

  const stopRecording = async () => {
    try {
      setIsLoading(true);
      await Voice.stop();
    } catch (error) {
      console.error('Stop recording error:', error);
      setIsLoading(false);
    }
  };

  const handlePress = () => {
    if (isRecording) {
      stopRecording();
    } else {
      startRecording();
    }
  };

  return (
    <View style={styles.container}>
      <TouchableOpacity
        style={[
          styles.recordButton,
          isRecording && styles.recordButtonActive,
          isLoading && styles.recordButtonLoading,
        ]}
        onPress={handlePress}
        disabled={isLoading}
      >
        {isLoading ? (
          <ActivityIndicator color="#fff" size="small" />
        ) : (
          <Icon
            name={isRecording ? 'mic' : 'mic-none'}
            size={24}
            color="#fff"
          />
        )}
      </TouchableOpacity>
      
      <Text style={styles.statusText}>
        {isRecording
          ? t('report.stopRecording')
          : isLoading
          ? t('common.loading')
          : t('report.startRecording')
        }
      </Text>

      {recognizedText ? (
        <View style={styles.resultContainer}>
          <Text style={styles.resultLabel}>Recognized:</Text>
          <Text style={styles.resultText}>{recognizedText}</Text>
        </View>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    padding: 16,
  },
  recordButton: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#667eea',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  recordButtonActive: {
    backgroundColor: '#e74c3c',
  },
  recordButtonLoading: {
    backgroundColor: '#95a5a6',
  },
  statusText: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    marginBottom: 8,
  },
  resultContainer: {
    marginTop: 16,
    padding: 12,
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
    width: '100%',
  },
  resultLabel: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#666',
    marginBottom: 4,
  },
  resultText: {
    fontSize: 14,
    color: '#333',
    lineHeight: 20,
  },
});

export default VoiceInput;
