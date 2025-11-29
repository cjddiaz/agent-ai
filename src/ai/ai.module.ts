import { Module } from '@nestjs/common';
import { AIClientFactory } from './ai-client.factory.js';

@Module({
  providers: [AIClientFactory],
  exports: [AIClientFactory],
})
export class AIModule {
  constructor() {
    console.log('AIModule inicializado');
  }
}

