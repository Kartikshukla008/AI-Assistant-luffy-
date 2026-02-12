import AudioRecorderPlayer from 'react-native-audio-recorder-player';
import { Platform } from 'react-native';
import { check, request, PERMISSIONS, RESULTS } from 'react-native-permissions';

class AudioService {
    private audioRecorderPlayer: AudioRecorderPlayer;
    private path: string | undefined;

    constructor() {
        this.audioRecorderPlayer = new AudioRecorderPlayer();
        this.audioRecorderPlayer.setSubscriptionDuration(0.1); // optional
    }

    async checkPermission(): Promise<boolean> {
        const permission = Platform.OS === 'android'
            ? PERMISSIONS.ANDROID.RECORD_AUDIO
            : PERMISSIONS.IOS.MICROPHONE;

        const result = await check(permission);
        if (result === RESULTS.GRANTED) return true;

        const requestResult = await request(permission);
        return requestResult === RESULTS.GRANTED;
    }

    async startRecording(): Promise<string> {
        const hasPermission = await this.checkPermission();
        if (!hasPermission) throw new Error('Microphone permission ddenied');

        // Start recording
        // Android: saves to cache (e.g., /data/user/0/.../cache/sound.mp4)
        // iOS: saves to documents
        const result = await this.audioRecorderPlayer.startRecorder();
        this.audioRecorderPlayer.addRecordBackListener((e) => {
            // You can update UI volume/meter here if you want
            return;
        });

        console.log('Recording started at:', result);
        return result;
    }

    async stopRecording(): Promise<string> {
        const result = await this.audioRecorderPlayer.stopRecorder();
        this.audioRecorderPlayer.removeRecordBackListener();
        console.log('Recording stopped at:', result);
        return result; // Returns file path
    }
}

export const audioService = new AudioService();
