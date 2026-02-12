import axios from 'axios';
import { Platform } from 'react-native';

// For Android Emulator, use 10.0.2.2 to access host localhost
// For iOS Simulator, use localhost
// For Physical Device, replace with your machine's LAN IP (e.g., 192.168.1.5)
const DEV_URL = Platform.OS === 'android' ? 'http://10.0.2.2:8000/api/v1' : 'http://localhost:8000/api/v1';

export const apiClient = axios.create({
    baseURL: DEV_URL,
    headers: {
        'Content-Type': 'application/json',
    },
    timeout: 10000, // 10 seconds timeout
});

export const sendAudioCommand = async (audioUri: string, context = {}) => {
    const formData = new FormData();

    const fileType = Platform.OS === 'ios' ? 'audio/m4a' : 'audio/mp4';
    const fileName = 'voice_command.' + (Platform.OS === 'ios' ? 'm4a' : 'mp4');

    formData.append('audio', {
        uri: audioUri,
        type: fileType, // mime type
        name: fileName,
    });

    // Also send context JSON stringified if backend expects it
    formData.append('context', JSON.stringify(context));

    try {
        const response = await apiClient.post('/process/audio', formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        });
        return response.data;
    } catch (error) {
        console.error('Audio Upload Error:', error);
        throw error;
    }
};
