import { io } from 'socket.io-client';
import { SOCKET_URL } from '../utils/constants';
import { getToken } from '../utils/storage';

let socket = null;

export const connectSocket = async () => {
  if (!socket) {
    const token = await getToken();
    socket = io(SOCKET_URL, {
      auth: {
        token: token
      },
      transports: ['websocket', 'polling']
    });
  }
  return socket;
};

export const disconnectSocket = () => {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
};

export const getSocket = async () => {
  if (!socket) {
    return await connectSocket();
  }
  return socket;
};

export default {
  connectSocket,
  disconnectSocket,
  getSocket
};

