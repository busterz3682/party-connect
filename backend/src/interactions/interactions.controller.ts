import { Controller, Post, Body } from '@nestjs/common';
import { InteractionsService } from './interactions.service';
import { InteractionType } from '@prisma/client';

@Controller('interactions')
export class InteractionsController {
  constructor(private readonly interactionsService: InteractionsService) {}

  @Post('message')
  async sendMessage(
    @Body() body: { senderId: string; receiverId: string; content: string },
  ) {
    return this.interactionsService.sendMessage(
      body.senderId,
      body.receiverId,
      body.content,
    );
  }

  @Post('heart')
  async sendInteraction(
    @Body() body: { senderId: string; receiverId: string; type: InteractionType },
  ) {
    return this.interactionsService.sendInteraction(
      body.senderId,
      body.receiverId,
      body.type,
    );
  }
}
