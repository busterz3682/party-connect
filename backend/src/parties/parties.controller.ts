import { Controller, Post, Get, Body, Param, Patch } from '@nestjs/common';
import { PartiesService } from './parties.service';
import { PartyStatus } from '@prisma/client';

@Controller('parties')
export class PartiesController {
  constructor(private readonly partiesService: PartiesService) {}

  @Post()
  async create(@Body() body: { name: string }) {
    return this.partiesService.createParty(body.name);
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    return this.partiesService.findById(id);
  }

  @Patch(':id/status')
  async updateStatus(
    @Param('id') id: string,
    @Body('status') status: PartyStatus,
  ) {
    return this.partiesService.updateStatus(id, status);
  }
}
