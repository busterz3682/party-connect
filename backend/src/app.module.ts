import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PrismaModule } from './prisma/prisma.module';
import { UsersModule } from './users/users.module';
import { PartiesModule } from './parties/parties.module';
import { EventsModule } from './events/events.module';
import { InteractionsModule } from './interactions/interactions.module';

@Module({
  imports: [
    PrismaModule,
    UsersModule,
    PartiesModule,
    EventsModule,
    InteractionsModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
