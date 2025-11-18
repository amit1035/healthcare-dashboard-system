import { useSocket } from '../context/SocketContext';

export function useRealTimeData() {
  const { socket } = useSocket();
  
  const subscribeToHealthMetrics = (callback) => {
    if (!socket) {
      // Return a no-op function if socket is not connected
      return () => {};
    }
    
    socket.on('health-metrics', callback);
    
    // Return a proper unsubscribe function
    return () => {
      socket.off('health-metrics', callback);
    };
  };
  
  const subscribeToAppointments = (callback) => {
    if (!socket) {
      // Return a no-op function if socket is not connected
      return () => {};
    }
    
    socket.on('appointment-update', callback);
    
    // Return a proper unsubscribe function
    return () => {
      socket.off('appointment-update', callback);
    };
  };
  
  const subscribeToMessages = (callback) => {
    if (!socket) {
      // Return a no-op function if socket is not connected
      return () => {};
    }
    
    socket.on('new-message', callback);
    
    // Return a proper unsubscribe function
    return () => {
      socket.off('new-message', callback);
    };
  };
  
  const sendMessage = (message) => {
    if (socket) {
      socket.emit('send-message', message);
    }
  };
  
  return {
    subscribeToHealthMetrics,
    subscribeToAppointments,
    subscribeToMessages,
    sendMessage
  };
}