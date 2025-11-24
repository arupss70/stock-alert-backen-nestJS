// stocks.module.ts
import { Module } from '@nestjs/common';
import { StocksController } from './stocks.controller';
import { StocksService } from './stocks.service';
import { HttpModule } from '@nestjs/axios';
import { ConfigModule } from '@nestjs/config';

@Module({
  imports: [
    HttpModule, // <-- REQUIRED for HttpService
    ConfigModule, // <-- REQUIRED for ConfigService
  ],
  controllers: [StocksController],
  providers: [StocksService],
})
export class StocksModule {}
