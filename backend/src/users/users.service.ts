import { Injectable, ConflictException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService) {}

  async joinParty(partyId: string, nickname: string) {
    // 1. 해당 파티에 이미 동일한 닉네임이 있는지 확인
    const existingUser = await this.prisma.user.findUnique({
      where: {
        partyId_nickname: {
          partyId,
          nickname,
        },
      },
    });

    if (existingUser) {
      throw new ConflictException('이미 사용 중인 닉네임입니다.');
    }

    // 2. 유저 생성
    return this.prisma.user.create({
      data: {
        partyId,
        nickname,
      },
    });
  }

  async findById(id: string) {
    const user = await this.prisma.user.findUnique({
      where: { id },
      include: {
        party: true,
      },
    });

    if (!user) {
      throw new NotFoundException('유저를 찾을 수 없습니다.');
    }

    return user;
  }
}
