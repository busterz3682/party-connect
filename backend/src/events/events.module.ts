import { Global, Module } from '@nestjs/common';
import { EventsGateway } from './events.gateway';

@Global() // 다른 모듈에서 EventsGateway를 쉽게 주입받아 사용할 수 있도록 글로벌 설정
@Module({
  providers: [EventsGateway],
  exports: [EventsGateway],
})
export class EventsModule {}
