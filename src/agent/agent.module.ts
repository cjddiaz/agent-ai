import { Module } from '@nestjs/common';
import { AgentService } from './agent.service.js';
import { AgentController } from './agent.controller.js';
import { SessionService } from './session.service.js';
import { AIModule } from '../ai/ai.module.js';
import { DatabaseModule } from '../database/database.module.js';

@Module({
  imports: [AIModule, DatabaseModule],
  controllers: [AgentController],
  providers: [AgentService, SessionService],
  exports: [AgentService, SessionService],
})
export class AgentModule {
  constructor() {
    console.log('AgentModule inicializado');
  }
}

