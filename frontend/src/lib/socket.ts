import { io, Socket } from 'socket.io-client';
import { useAuthStore } from '@/store/auth.store';
import { API_URL } from '@/api/axios';

let socket: Socket | null = null;

// One shared connection, to the same server as the REST API
export const getSocket = (): Socket => {
  if (!socket) {
    socket = io(API_URL || window.location.origin, {
      autoConnect: false,
      // A function (not a plain object) so socket.io-client re-reads the
      // current access token on every (re)connect attempt, in case it refreshed.
      auth: (cb) => cb({ token: useAuthStore.getState().accessToken }),
    });
  }
  return socket;
};

export const connectSocket = () => {
  const s = getSocket();
  if (!s.connected) s.connect();
  return s;
};

export const disconnectSocket = () => {
  socket?.disconnect();
};