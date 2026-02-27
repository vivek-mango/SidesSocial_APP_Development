import {io} from 'socket.io-client';

const SOCKET_URL = 'ws://api.sidessocial.com:3001';


class SocketService {
  socket;

  constructor() {
    console.log(' sicket url', SOCKET_URL);
    this.socket = io(SOCKET_URL, {
      transports: ['websocket'], // Use WebSocket transport
      autoConnect: true, // Automatically connect to the server
    });

    this.socket.on('connect', () => {
      console.log('Connected to Socket.IO server');
    });

    this.socket.on('disconnect', () => {
      console.log('Disconnected from Socket.IO server');
    });

    this.socket.on('newComment', comment => {
      // Handle new comment event
      // console.log('New comment::::::::::::', comment);
    });

    this.socket.on('newReply', reply => {
      // Handle new reply event
      // console.log('New reply:', reply);
    });
  }

  // Add other methods to emit events or handle additional socket events
}

export default new SocketService();
