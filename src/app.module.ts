import { Module } from '@nestjs/common';
import { AgentModule } from './agent/agent.module.js';
import { DatabaseModule } from './database/database.module.js';

@Module({
  imports: [DatabaseModule, AgentModule],
})
export class AppModule {}



