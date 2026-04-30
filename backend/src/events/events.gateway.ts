import {
  WebSocketGateway,
  WebSocketServer,
  OnGatewayConnection,
  OnGatewayDisconnect,
  SubscribeMessage,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { Logger } from '@nestjs/common';

@WebSocketGateway({
  cors: {
    origin: '*', // MVP이므로 모든 오리진 허용 (배포 시 제한 필요)
  },
})
export class EventsGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  private logger: Logger = new Logger('EventsGateway');

  // 소켓 연결 시 실행
  handleConnection(client: Socket) {
    const userId = client.handshake.query.userId as string;
    
    if (userId) {
      // 유저 전용 룸에 입장 (개인 알림 수신용)
      client.join(`user-${userId}`);
      this.logger.log(`Client connected: ${client.id} (User: ${userId})`);
    } else {
      this.logger.log(`Client connected: ${client.id} (Anonymous)`);
    }
  }

  // 소켓 연결 해제 시 실행
  handleDisconnect(client: Socket) {
    this.logger.log(`Client disconnected: ${client.id}`);
  }

  // 특정 유저에게 실시간 알림 전송 (Service에서 호출용)
  sendToUser(userId: string, event: string, data: any) {
    this.server.to(`user-${userId}`).emit(event, data);
  }

  // 파티 전체에게 브로드캐스트 (예: 랭킹 업데이트)
  broadcastToParty(partyId: string, event: string, data: any) {
    // 여기서는 간단히 전체 브로드캐스트로 구현 (필요 시 파티별 룸 생성 가능)
    this.server.emit(event, data);
  }
}
