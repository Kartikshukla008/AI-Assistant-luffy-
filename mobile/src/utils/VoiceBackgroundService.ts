import BackgroundService from 'react-native-background-actions';
import notifee, { AndroidImportance } from '@notifee/react-native';
import { PorcupineManager } from '@picovoice/porcupine-react-native';
import { BuiltInKeyword } from '@picovoice/porcupine-react-native';

const sleep = (time: number) => new Promise((resolve) => setTimeout(() => resolve(time), time));

// PICOVOICE ACCESS KEY (You must get this from https://console.picovoice.ai/)
const ACCESS_KEY = "YOUR_ACCESS_KEY_HERE";

class VoiceBackgroundService {
    porcupineManager: PorcupineManager | null = null;
    isListening = false;

    // The core task function required by 'react-native-background-actions'
    async veryIntensiveTask(taskDataArguments: any) {
        // Example: Infinite loop to keep service alive if needed, 
        // though Porcupine runs on its own thread usually.
        const { delay } = taskDataArguments;
        await new Promise(async (resolve) => {
            while (BackgroundService.isRunning()) {
                // Keep the service alive
                await sleep(delay);
            }
        });
    }

    // Configure and start everything
    async start() {
        if (this.isListening) return;

        // 1. Configure Notification (Required for Foreground Service)
        const channelId = await notifee.createChannel({
            id: 'luffy_voice_channel',
            name: 'Luffy Voice Service',
            importance: AndroidImportance.HIGH,
        });

        const options = {
            taskName: 'Luffy Voice Service',
            taskTitle: 'Luffy is Listening 🍖',
            taskDesc: 'Say "Hey Luffy" to wake me up!',
            taskIcon: {
                name: 'ic_launcher',
                type: 'mipmap',
            },
            color: '#ff00ff',
            linkingURI: 'luffyapp://chat', // Open app on tap
            parameters: {
                delay: 1000,
            },
        };

        // 2. Initialize Wake Word Engine (Porcupine)
        try {
            this.porcupineManager = await PorcupineManager.fromBuiltInKeywords(
                ACCESS_KEY,
                [BuiltInKeyword.PORCUPINE], // Using "Porcupine" as default since "Luffy" requires custom wake word file
                this.onWakeWordDetected
            );

            await this.porcupineManager.start();
            console.log("Porcupine (Wake Word) started!");

            // 3. Start Background Service
            await BackgroundService.start(this.veryIntensiveTask, options);
            await BackgroundService.updateNotification({ taskDesc: 'Listening for "Porcupine"...' });

            this.isListening = true;

        } catch (e: any) {
            console.error("Error starting voice service:", e);
        }
    }

    async stop() {
        if (!this.isListening) return;

        // Stop Wake Word
        if (this.porcupineManager) {
            await this.porcupineManager.stop();
            this.porcupineManager = null;
        }

        // Stop Background Service
        await BackgroundService.stop();
        this.isListening = false;
    }

    // Callback when "Hey Porcupine" (or "Hey Luffy") is detected
    onWakeWordDetected = async (keywordIndex: number) => {
        console.log(`Wake word detected! Index: ${keywordIndex}`);

        // 1. Notify User (Sound or Vibration)
        await notifee.displayNotification({
            title: 'Luffy AI',
            body: 'I heard you! Listening for command...',
            android: {
                channelId: 'luffy_voice_channel',
                pressAction: {
                    id: 'default',
                },
            },
        });

        // 2. Trigger Main App Recording Logic
        // In a real app, you would use an EventEmitter to tell the UI to start recording
        // or start a headless recording task here.
        // For now, we log it.
        console.log("--> TRIGGER RECORDING NOW <--");
    }
}

export const voiceService = new VoiceBackgroundService();
