import { create } from 'zustand';

export type Message = {
    id: string;
    role: 'user' | 'assistant';
    content: string;
    isAudio?: boolean;
};

type ChatStore = {
    messages: Message[];
    isRecording: boolean;
    isProcessing: boolean;
    addMessage: (msg: Message) => void;
    setRecording: (recording: boolean) => void;
    setProcessing: (processing: boolean) => void;
    clearChat: () => void;
};

export const useChatStore = create<ChatStore>((set) => ({
    messages: [],
    isRecording: false,
    isProcessing: false,
    addMessage: (msg) => set((state) => ({ messages: [...state.messages, msg] })),
    setRecording: (recording) => set({ isRecording: recording }),
    setProcessing: (processing) => set({ isProcessing: processing }),
    clearChat: () => set({ messages: [] }),
}));
