// stocks.controller.ts
import {
  Controller,
  Get,
  Query,
  UseGuards,
  ClassSerializerInterceptor,
  UseInterceptors,
  Res,
} from '@nestjs/common';
import { StocksService } from './stocks.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { stockMessage } from '../utils/messages';
import {
  StockDailyInput,
  StockInput,
  StockMonthlyInput,
  StockWeeklyInput,
} from './dto/input';
import { StockResponse } from './dto/output/stock.response.dto';
import { ApiCommonResponse } from '../common/decorators/api-common-response.decorator';
import { BadRequestResponseDto } from 'src/common/dto/bad-request-response.dto';
import {
  ApiTags,
  ApiOperation,
  ApiBadRequestResponse,
  ApiCookieAuth,
} from '@nestjs/swagger';
import { StockWeeklyAdjustedResponse } from './dto/output';
import { StockMonthlyAdjustedInput } from './dto/input/stock.monthly.adjusted.dto';

@ApiTags('Stock')
@ApiCookieAuth('access_token')
@Controller('stocks/v1')
@UseInterceptors(ClassSerializerInterceptor)
@UseGuards(JwtAuthGuard) // Protect all routes
export class StocksController {
  constructor(private readonly stocksService: StocksService) {}

  @Get('market-intra-day')
  @ApiOperation({ summary: stockMessage.marketIntraDayOperation })
  @ApiCommonResponse(StockResponse, 201, stockMessage.marketIntraDaySuccess)
  @ApiBadRequestResponse({
    description: stockMessage.marketIntraDayFailed,
    type: BadRequestResponseDto,
  })
  async marketIntraDay(
    @Query() stockDto: StockInput, // ✅ DTO for GET query params
    @Res({ passthrough: true }) response: Response,
  ) {
    return this.stocksService.getMarketStockIntraDay(stockDto, response);
  }

  @Get('market-Daily')
  @ApiOperation({ summary: stockMessage.marketDailyOperation })
  @ApiCommonResponse(StockResponse, 201, stockMessage.marketDailySuccess)
  @ApiBadRequestResponse({
    description: stockMessage.marketDailyFailed,
    type: BadRequestResponseDto,
  })
  async marketDaily(
    @Query() stockDailyDto: StockDailyInput, // ✅ DTO for GET query params
    @Res({ passthrough: true }) response: Response,
  ) {
    return this.stocksService.getMarketStockDaily(stockDailyDto, response);
  }

  @Get('market-Daily-Adjust')
  @ApiOperation({ summary: stockMessage.marketDailyAdjustOperation })
  @ApiCommonResponse(StockResponse, 201, stockMessage.marketDailyAdjustSuccess)
  @ApiBadRequestResponse({
    description: stockMessage.marketDailyAdjustFailed,
    type: BadRequestResponseDto,
  })
  async marketDailyAdjust(
    @Query() stockDailyAdjustDto: StockDailyInput, // ✅ DTO for GET query params
    @Res({ passthrough: true }) response: Response,
  ) {
    return this.stocksService.getMarketStockDailyAdjust(
      stockDailyAdjustDto,
      response,
    );
  }

  @Get('market-Weekly')
  @ApiOperation({ summary: stockMessage.marketWeeklyOperation })
  @ApiCommonResponse(StockResponse, 201, stockMessage.marketWeeklySuccess)
  @ApiBadRequestResponse({
    description: stockMessage.marketWeeklyFailed,
    type: BadRequestResponseDto,
  })
  async marketWeekly(
    @Query() stockWeeklyDto: StockWeeklyInput, // ✅ DTO for GET query params
    @Res({ passthrough: true }) response: Response,
  ) {
    return this.stocksService.getMarketStockWeekly(stockWeeklyDto, response);
  }

  @Get('market-Weekly-Adjust')
  @ApiOperation({ summary: stockMessage.marketWeeklyAdjustedOperation })
  @ApiCommonResponse(
    StockResponse,
    201,
    stockMessage.marketWeeklyAdjustedSuccess,
  )
  @ApiBadRequestResponse({
    description: stockMessage.marketWeeklyAdjustedFailed,
    type: BadRequestResponseDto,
  })
  async marketWeeklyAdjust(
    @Query() stockWeeklyAdjustDto: StockWeeklyInput, // ✅ DTO for GET query params
    @Res({ passthrough: true }) response: Response,
  ) {
    return this.stocksService.getMarketStockWeeklyAdjust(
      stockWeeklyAdjustDto,
      response,
    );
  }

  @Get('market-Monthly')
  @ApiOperation({ summary: stockMessage.marketMonthlyOperation })
  @ApiCommonResponse(StockResponse, 201, stockMessage.marketMonthlySuccess)
  @ApiBadRequestResponse({
    description: stockMessage.marketMonthlyFailed,
    type: BadRequestResponseDto,
  })
  async marketMonthly(
    @Query() stockMonthlyDto: StockMonthlyInput, // ✅ DTO for GET query params
    @Res({ passthrough: true }) response: Response,
  ) {
    return this.stocksService.getMarketStockMonthly(stockMonthlyDto, response);
  }

  @Get('market-Monthly-Adjust')
  @ApiOperation({ summary: stockMessage.marketMonthlyAdjustedOperation })
  @ApiCommonResponse(
    StockWeeklyAdjustedResponse,
    201,
    stockMessage.marketMonthlyAdjustedSuccess,
  )
  @ApiBadRequestResponse({
    description: stockMessage.marketMonthlyAdjustedFailed,
    type: BadRequestResponseDto,
  })
  async marketMonthlyAdjust(
    @Query() stockMonthlyDto: StockMonthlyAdjustedInput, // ✅ DTO for GET query params
    @Res({ passthrough: true }) response: Response,
  ) {
    return this.stocksService.getMarketStockMonthlyAdjust(
      stockMonthlyDto,
      response,
    );
  } 
}
