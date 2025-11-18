import React, { createContext, useContext, useEffect, useState, useRef } from 'react';
import io from 'socket.io-client';
import { useAuth } from './AuthContext';

const SocketContext = createContext();

export function useSocket() {
  return useContext(SocketContext);
}

export function SocketProvider({ children }) {
  const [socket, setSocket] = useState(null);
  const { currentUser } = useAuth();
  const socketRef = useRef(null);

  useEffect(() => {
    if (currentUser) {
      // For development, we'll use a mock socket
      // In production, you would connect to your actual socket server
      const newSocket = {
        on: (event, callback) => {
          // Mock socket events for development
          console.log(`Mock socket listening for: ${event}`);
        },
        off: (event, callback) => {
          console.log(`Mock socket stopped listening for: ${event}`);
        },
        emit: (event, data) => {
          console.log(`Mock socket emitted: ${event}`, data);
        }
      };
      
      socketRef.current = newSocket;
      setSocket(newSocket);
      
      return () => {
        socketRef.current = null;
        setSocket(null);
      };
    } else {
      if (socketRef.current) {
        socketRef.current = null;
        setSocket(null);
      }
    }
  }, [currentUser]);

  const value = {
    socket
  };

  return (
    <SocketContext.Provider value={value}>
      {children}
    </SocketContext.Provider>
  );
}