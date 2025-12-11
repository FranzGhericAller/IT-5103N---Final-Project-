import Voice from '@react-native-voice/voice';
import {useEffect, useState} from 'react';

export const useVoiceSearch = (onResult: (text: string) => void) => {
  const [listening, setListening] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    Voice.onSpeechResults = event => {
      const [first] = event.value ?? [];
      if (first) {
        onResult(first);
      }
      setListening(false);
    };

    Voice.onSpeechError = err => {
      setError(err.error?.message ?? 'Voice search failed');
      setListening(false);
    };

    return () => {
      Voice.destroy().then(Voice.removeAllListeners);
    };
  }, [onResult]);

  const start = async () => {
    setError(null);
    try {
      await Voice.start('en-US');
      setListening(true);
    } catch (err: any) {
      setError(err.message);
    }
  };

  const stop = async () => {
    await Voice.stop();
    setListening(false);
  };

  return {start, stop, listening, error};
};

