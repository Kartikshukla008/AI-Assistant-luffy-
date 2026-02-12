import React, { useState } from 'react';
import { View, Text, TouchableOpacity, FlatList, StyleSheet, StatusBar, ActivityIndicator, Linking, Alert } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { useChatStore } from '../store/chatStore';
import { audioService } from '../utils/AudioService';
import { sendAudioCommand } from '../api/client';
// import { Mic, Send } from 'lucide-react-native'; // Uncomment when installed

const ChatScreen = () => {
    const { messages, isRecording, isProcessing, addMessage, setRecording, setProcessing } = useChatStore();
    const [inputText, setInputText] = useState('');

    const handleAssistantAction = (intent: string, params: any) => {
        console.log(`Executing Action: ${intent}`, params);

        switch (intent) {
            case 'call_contact':
                const number = params.phone_number || '1234567890'; // Mock number if not provided
                Linking.openURL(`tel:${number}`);
                break;
            case 'open_app':
                const appName = params.app_name?.toLowerCase();
                if (appName === 'youtube') Linking.openURL('https://youtube.com');
                else if (appName === 'google' || appName === 'browser') Linking.openURL('https://google.com');
                else Alert.alert("App Launch", `I can't open ${appName} yet, but I would if I knew the scheme!`);
                break;
            case 'take_photo':
                // In a real app, navigate to camera screen
                Alert.alert("Say Cheese!", "Opening Camera...");
                break;
            case 'play_music':
                Linking.openURL('spotify:'); // Tries to open Spotify
                break;
            case 'auth_request':
                // Handled in backend response text usually, but UI might want to show a lock icon
                Alert.alert("Security Alert", "Captain! I need the password!");
                break;
            default:
                break;
        }
    };

    const handleMicPress = async () => {
        try {
            if (isRecording) {
                // Stop Recording
                const path = await audioService.stopRecording();
                setRecording(false);
                setProcessing(true);

                // Add temporary user message
                addMessage({
                    id: Date.now().toString(),
                    role: 'user',
                    content: '🎤 Audio Command',
                    isAudio: true
                });

                // Send to Backend
                console.log("Sending audio to backend...");
                const response = await sendAudioCommand(path);
                console.log("Response:", response);

                // Add Assistant Response
                addMessage({
                    id: (Date.now() + 1).toString(),
                    role: 'assistant',
                    content: response.assistant_reply
                });

                setProcessing(false);

                // Execute Action
                handleAssistantAction(response.intent, response.parameters);

            } else {
                // Start Recording
                const hasPermission = await audioService.checkPermission();
                if (hasPermission) {
                    await audioService.startRecording();
                    setRecording(true);
                } else {
                    console.log("Permission denied");
                }
            }
        } catch (error) {
            console.error("Mic Error:", error);
            setRecording(false); // Reset state
            setProcessing(false);
            addMessage({
                id: Date.now().toString(),
                role: 'assistant',
                content: 'Sorry, I drifted off! Try again.'
            });
        }
    };

    const renderMessage = ({ item }: { item: import('../store/chatStore').Message }) => (
        <View style={[
            styles.messageBubble,
            item.role === 'user' ? styles.userBubble : styles.assistantBubble
        ]}>
            <Text style={styles.messageText}>{item.content}</Text>
        </View>
    );

    return (
        <LinearGradient
            colors={['#1a2a6c', '#b21f1f', '#fdbb2d']} // Pirate King Colors (Deep Blue -> Red -> Gold)
            style={styles.container}
        >
            <StatusBar barStyle="light-content" />

            {/* Header */}
            <View style={styles.header}>
                <Text style={styles.headerTitle}>Luffy AI 🏴‍☠️</Text>
            </View>

            {/* Chat Area */}
            <FlatList
                data={messages}
                renderItem={renderMessage}
                keyExtractor={(item) => item.id}
                contentContainerStyle={styles.chatContainer}
            />

            {/* Simple Loading Indicator */}
            {isProcessing && (
                <View style={styles.processingContainer}>
                    <ActivityIndicator size="small" color="#FFF" />
                    <Text style={styles.processingText}>Thinking...</Text>
                </View>
            )}

            {/* Input Area */}
            <View style={styles.inputContainer}>
                <TouchableOpacity
                    style={[styles.micButton, isRecording && styles.recordingButton]}
                    onPress={handleMicPress}
                    onLongPress={async () => {
                        // Secret Long Press to toggle Background Mode
                        console.log("Toggling Background Mode...");
                        const { voiceService } = require('../utils/VoiceBackgroundService'); // Lazy import
                        await voiceService.start();
                        Alert.alert("Background Mode", "Listening Started! Say 'Porcupine'!");
                    }}
                >
                    <Text style={styles.micText}>🎤</Text>
                </TouchableOpacity>
            </View>
        </LinearGradient>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    header: {
        paddingTop: 50,
        paddingBottom: 20,
        alignItems: 'center',
        backgroundColor: 'rgba(0,0,0,0.3)', // Glassmorphism
    },
    headerTitle: {
        color: '#FFF',
        fontSize: 24,
        fontWeight: 'bold',
        letterSpacing: 1,
    },
    chatContainer: {
        padding: 20,
        paddingBottom: 100,
    },
    messageBubble: {
        padding: 15,
        borderRadius: 20,
        marginBottom: 10,
        maxWidth: '80%',
    },
    userBubble: {
        alignSelf: 'flex-end',
        backgroundColor: 'rgba(255, 255, 255, 0.2)', // Glassy White
        borderBottomRightRadius: 2,
    },
    assistantBubble: {
        alignSelf: 'flex-start',
        backgroundColor: 'rgba(0, 0, 0, 0.4)', // Glassy Dark
        borderBottomLeftRadius: 2,
    },
    messageText: {
        color: '#FFF',
        fontSize: 16,
    },
    inputContainer: {
        position: 'absolute',
        bottom: 30,
        left: 0,
        right: 0,
        alignItems: 'center',
    },
    micButton: {
        width: 70,
        height: 70,
        borderRadius: 35,
        backgroundColor: '#FF4500', // Luffy Red
        justifyContent: 'center',
        alignItems: 'center',
        elevation: 8,
        shadowColor: '#FF4500',
        shadowOpacity: 0.6,
        shadowRadius: 10,
    },
    recordingButton: {
        backgroundColor: '#ff0000',
        transform: [{ scale: 1.1 }],
    },
    micText: {
        fontSize: 30,
    },
    processingContainer: {
        position: 'absolute',
        bottom: 110,
        alignSelf: 'center',
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'rgba(0,0,0,0.6)',
        padding: 10,
        borderRadius: 20,
    },
    processingText: {
        color: '#FFF',
        marginLeft: 10,
        fontSize: 14,
    },
});

export default ChatScreen;
