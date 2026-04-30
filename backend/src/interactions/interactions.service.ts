import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { EventsGateway } from '../events/events.gateway';
import { InteractionType } from '@prisma/client';

@Injectable()
export class InteractionsService {
  constructor(
    private prisma: PrismaService,
    private eventsGateway: EventsGateway,
  ) {}

  // 1. 쪽지 보내기
  async sendMessage(senderId: string, receiverId: string, content: string) {
    // 쪽지 저장
    const message = await this.prisma.message.create({
      data: {
        senderId,
        receiverId,
        content,
      },
      include: {
        sender: {
          select: { nickname: true },
        },
      },
    });

    // 실시간 알림 전송 (받는 사람의 룸으로)
    this.eventsGateway.sendToUser(receiverId, 'new-message', {
      senderNickname: message.sender.nickname,
      content: message.content,
      createdAt: message.createdAt,
    });

    return message;
  }

  // 2. 호감도/큐피트 보내기
  async sendInteraction(senderId: string, receiverId: string, type: InteractionType) {
    // 상호작용 저장
    const interaction = await this.prisma.interaction.create({
      data: {
        senderId,
        receiverId,
        type,
      },
      include: {
        sender: {
          select: { nickname: true },
        },
      },
    });

    // 실시간 알림 전송 (받는 사람의 룸으로)
    this.eventsGateway.sendToUser(receiverId, 'new-interaction', {
      senderNickname: interaction.sender.nickname,
      type: interaction.type,
      createdAt: interaction.createdAt,
    });

    // TODO: 실시간 랭킹 업데이트 로직 (필요 시 추가)

    return interaction;
  }
}
