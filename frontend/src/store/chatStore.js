import { create } from 'zustand';
import { io } from 'socket.io-client';
import api from '../lib/api.js';
import { useAuthStore } from './authStore.js';

export const useChatStore = create((set, get) => ({
  rooms: [],
  currentRoomId: null,
  messages: {},
  socket: null,
  isReady: false,
  async bootstrap() {
    await get().loadRooms();
    get().connectSocket();
  },
  async loadRooms() {
    try {
      const { data } = await api.get('/chat/rooms');
      set((state) => ({
        rooms: data.rooms,
        currentRoomId: state.currentRoomId ?? data.rooms[0]?._id ?? null,
      }));
      const defaultRoom = data.rooms[0]?._id;
      if (defaultRoom) {
        await get().selectRoom(defaultRoom);
      } else {
        set((state) => ({
          messages: { ...state.messages },
          currentRoomId: null,
        }));
      }
    } catch (error) {
      console.error('Failed to load rooms', error);
      set({ rooms: [] });
    }
  },
  connectSocket() {
    const { token } = useAuthStore.getState();
    if (!token || get().socket) return;

    const socket = io(import.meta.env.VITE_SOCKET_URL ?? 'http://localhost:5000', {
      auth: { token },
    });

    // We register listeners once and reuse them, keeping everything in sync with the store state.
    socket.on('chatMessage', (payload) => {
      const targetRoomId = payload.roomId ?? payload.message?.room?.toString();
      if (!targetRoomId) return;
      const msg = payload.message ?? payload;
      get().pushMessage(targetRoomId, msg);
    });

    socket.on('connect', () => {
      set({ isReady: true });
      const roomId = get().currentRoomId;
      if (roomId) {
        socket.emit('joinRoom', { roomId });
      }
    });

    set({ socket });
  },
  async selectRoom(roomId) {
    if (!roomId) {
      set({ currentRoomId: null });
      return;
    }

    set({ currentRoomId: roomId });

    if (!get().messages[roomId]) {
      try {
        const { data } = await api.get(`/chat/rooms/${roomId}/messages`);
        set((state) => ({
          messages: { ...state.messages, [roomId]: data.messages },
        }));
      } catch (error) {
        console.error('Failed to load messages for room', roomId, error);
      }
    }

    const { socket } = get();
    if (socket) {
      socket.emit('joinRoom', { roomId });
    }
  },
  pushMessage(roomId, message) {
    set((state) => {
      const existing = state.messages[roomId] ?? [];
      const alreadyThere = message?._id && existing.some((m) => (m._id ?? m.messageId) === message._id);
      return alreadyThere
        ? { messages: state.messages }
        : {
            messages: {
              ...state.messages,
              [roomId]: [...existing, message],
            },
          };
    });
  },
  async sendMessage(roomId, payload) {
    if (!roomId) return;
    try {
      const { data } = await api.post(`/chat/rooms/${roomId}/messages`, payload);
      // Fallback append so the sender sees it immediately; socket broadcast will be de-duped
      if (data.message) {
        get().pushMessage(roomId, data.message);
      }
      if (data.aiMessage) {
        get().pushMessage(roomId, data.aiMessage);
      }
    } catch (error) {
      console.error('Failed to send message', error);
    }
  },
}));
