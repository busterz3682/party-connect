import { useEffect, useState } from 'react';
import { io, Socket } from 'socket.io-client';

const SOCKET_URL = process.env.NEXT_PUBLIC_SOCKET_URL || 'http://localhost:3000';

export const useSocket = (userId: string | null) => {
  const [socket, setSocket] = useState<Socket | null>(null);

  useEffect(() => {
    if (!userId) return;

    // 소켓 연결 (userId를 쿼리로 전달하여 개인 룸 자동 입장)
    const socketInstance = io(SOCKET_URL, {
      query: { userId },
    });

    socketInstance.on('connect', () => {
      console.log('Socket connected:', socketInstance.id);
    });

    setSocket(socketInstance);

    // 컴포넌트 언마운트 시 연결 해제
    return () => {
      socketInstance.disconnect();
    };
  }, [userId]);

  return socket;
};
