import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { PartyStatus } from '@prisma/client';

@Injectable()
export class PartiesService {
  constructor(private prisma: PrismaService) {}

  async createParty(name: string) {
    return this.prisma.party.create({
      data: {
        name,
        status: PartyStatus.PENDING,
      },
    });
  }

  async findById(id: string) {
    const party = await this.prisma.party.findUnique({
      where: { id },
      include: {
        users: {
          select: {
            id: true,
            nickname: true,
          },
        },
      },
    });

    if (!party) {
      throw new NotFoundException('파티를 찾을 수 없습니다.');
    }

    return party;
  }

  async updateStatus(id: string, status: PartyStatus) {
    return this.prisma.party.update({
      where: { id },
      data: { 
        status,
        startTime: status === PartyStatus.ACTIVE ? new Date() : undefined,
        endTime: status === PartyStatus.FINISHED ? new Date() : undefined,
      },
    });
  }
}
