// stocks.service.ts
import { Injectable, HttpException, HttpStatus } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { HttpService } from '@nestjs/axios';
import {
  StockInput,
  StockDailyInput,
  StockDailyAdjustInput,
  StockWeeklyInput,
  StockWeeklyAdjustedInput,
  StockMonthlyInput,
  StockMonthlyAdjustedInput
} from './dto/input';
import {
  StockResponse,
  StockDailyResponse,
  StockDailyAdjustResponse,
  StockWeeklyResponse,
  StockWeeklyAdjustedResponse,
  StockMonthlyResponse,
  StockMonthlyAdjustedResponse
} from './dto/output';
import { ApiResponseDto } from '../common/dto/api-response.dto';
import { createSuccessResponse } from 'src/utils/response.util';
import { stockMessage } from 'src/utils/messages';
import { BadRequestResponseDto } from 'src/common/dto/bad-request-response.dto';

@Injectable()
export class StocksService {
  private base = 'https://www.alphavantage.co/query';
  constructor(
    private readonly http: HttpService,
    private configService: ConfigService,
  ) {}
  async getMarketStockIntraDay(
    stockDto: StockInput,
    res: Response,
  ): Promise<ApiResponseDto<StockResponse>> {
    const { ticker } = stockDto;
    const key = this.configService.get<string>('ALPHA_KEY');
    const response = await this.http
      .get(this.base, {
        params: {
          function: 'TIME_SERIES_INTRADAY',
          symbol: ticker,
          interval: '5min',
          apikey: key,
        },
      })
      .toPromise()
      .then((res: any) => res.data);

    const series = response['Time Series (5min)'];

    if (!series) {
      throw new HttpException(
        BadRequestResponseDto.create(
          stockMessage.marketIntraDayFailed,
          'Bad Request',
          HttpStatus.BAD_REQUEST,
        ),
        HttpStatus.BAD_REQUEST,
      );
    }

    const raw = {
      metaData: {
        Information: response['Meta Data']['1. Information'],
        Symbol: response['Meta Data']['2. Symbol'],
        LastRefreshed: response['Meta Data']['3. Last Refreshed'],
        Interval: response['Meta Data']['4. Interval'],
        OutputSize: response['Meta Data']['5. Output Size'],
        TimeZone: response['Meta Data']['6. Time Zone'],
      },
      timeSeries5min: Object.fromEntries(
        Object.entries(response['Time Series (5min)']).map(
          ([timestamp, data]: any) => [
            timestamp,
            {
              open: data['1. open'],
              high: data['2. high'],
              low: data['3. low'],
              close: data['4. close'],
              volume: data['5. volume'],
            },
          ],
        ),
      ),
    };

    return createSuccessResponse(
      raw,
      stockMessage.marketIntraDaySuccess,
      StockResponse,
    );
  }

  async getMarketStockDaily(
    stockDailyDto: StockDailyInput,
    res: Response,
  ): Promise<ApiResponseDto<StockDailyResponse>> {
    const { ticker } = stockDailyDto;
    const key = this.configService.get<string>('ALPHA_KEY');

    const response = await this.http
      .get(this.base, {
        params: {
          function: 'TIME_SERIES_DAILY',
          symbol: ticker,
          apikey: key,
        },
      })
      .toPromise()
      .then((res: any) => res.data);
    // Safe check
    const series = response['Time Series (Daily)'];

    if (!series) {
      throw new HttpException(
        BadRequestResponseDto.create(
          stockMessage.marketDailyFailed,
          'Bad Request',
          HttpStatus.BAD_REQUEST,
        ),
        HttpStatus.BAD_REQUEST,
      );
    }

    const raw = {
      metaData: {
        Information: response['Meta Data']['1. Information'],
        Symbol: response['Meta Data']['2. Symbol'],
        LastRefreshed: response['Meta Data']['3. Last Refreshed'],
        OutputSize: response['Meta Data']['4. Output Size'],
        TimeZone: response['Meta Data']['5. Time Zone'],
      },
      timeSeriesDaily: Object.fromEntries(
        Object.entries(series).map(([date, data]: any) => [
          date,
          {
            open: data['1. open'],
            high: data['2. high'],
            low: data['3. low'],
            close: data['4. close'],
            volume: data['5. volume'],
          },
        ]),
      ),
    };

    return createSuccessResponse(
      raw,
      stockMessage.marketDailySuccess,
      StockDailyResponse,
    );
  }

  // This api given failed response because it's premium endpoint of alpha vantage
  async getMarketStockDailyAdjust(
    stockDailyAdjustDto: StockDailyAdjustInput,
    res: Response,
  ): Promise<ApiResponseDto<StockDailyAdjustResponse>> {
    const { ticker } = stockDailyAdjustDto;
    const key = this.configService.get<string>('ALPHA_KEY');

    const response = await this.http
      .get(this.base, {
        params: {
          function: 'TIME_SERIES_DAILY_ADJUSTED',
          symbol: ticker,
          apikey: key,
        },
      })
      .toPromise()
      .then((res: any) => res.data);

    // Safe check
    const series = response['Time Series (Daily)'];

    if (!series) {
      throw new HttpException(
        BadRequestResponseDto.create(
          stockMessage.marketDailyAdjustFailed,
          'Bad Request',
          HttpStatus.BAD_REQUEST,
        ),
        HttpStatus.BAD_REQUEST,
      );
    }

    const raw = {
      metaData: {
        Information: response['Meta Data']['1. Information'],
        Symbol: response['Meta Data']['2. Symbol'],
        LastRefreshed: response['Meta Data']['3. Last Refreshed'],
        OutputSize: response['Meta Data']['4. Output Size'],
        TimeZone: response['Meta Data']['5. Time Zone'],
      },
      timeSeriesDailyAdjusted: Object.fromEntries(
        Object.entries(series).map(([date, data]: any) => [
          date,
          {
            open: data['1. open'],
            high: data['2. high'],
            low: data['3. low'],
            close: data['4. close'],
            adjustedClose: data['5. adjusted close'],
            volume: data['6. volume'],
            dividendAmount: data['7. dividend amount'],
            splitCoefficient: data['8. split coefficient'],
          },
        ]),
      ),
    };

    return createSuccessResponse(
      raw,
      stockMessage.marketDailyAdjustSuccess,
      StockDailyAdjustResponse,
    );
  }

  async getMarketStockWeekly(
    stockWeeklyDto: StockWeeklyInput,
    res: Response,
  ): Promise<ApiResponseDto<StockWeeklyResponse>> {
    const { ticker } = stockWeeklyDto;
    const key = this.configService.get<string>('ALPHA_KEY');

    const response = await this.http
      .get(this.base, {
        params: {
          function: 'TIME_SERIES_WEEKLY',
          symbol: ticker,
          apikey: key,
        },
      })
      .toPromise()
      .then((res: any) => res.data);

    // Safe check
    const series = response['Weekly Time Series'];

    if (!series) {
      throw new HttpException(
        BadRequestResponseDto.create(
          stockMessage.marketWeeklyFailed,
          'Bad Request',
          HttpStatus.BAD_REQUEST,
        ),
        HttpStatus.BAD_REQUEST,
      );
    }

    const raw = {
      metaData: {
        Information: response['Meta Data']['1. Information'],
        Symbol: response['Meta Data']['2. Symbol'],
        LastRefreshed: response['Meta Data']['3. Last Refreshed'],
      },
      timeSeriesWeekly: Object.fromEntries(
        Object.entries(series).map(([date, data]: any) => [
          date,
          {
            open: data['1. open'],
            high: data['2. high'],
            low: data['3. low'],
            close: data['4. close'],
            volume: data['5. volume'],
          },
        ]),
      ),
    };

    return createSuccessResponse(
      raw,
      stockMessage.marketWeeklySuccess,
      StockWeeklyResponse,
    );
  }

  async getMarketStockWeeklyAdjust(
    stockWeeklyAdjustDto: StockWeeklyAdjustedInput,
    res: Response,
  ): Promise<ApiResponseDto<StockWeeklyAdjustedResponse>> {
    const { ticker } = stockWeeklyAdjustDto;
    const key = this.configService.get<string>('ALPHA_KEY');

    const response = await this.http
      .get(this.base, {
        params: {
          function: 'TIME_SERIES_WEEKLY_ADJUSTED',
          symbol: ticker,
          apikey: key,
        },
      })
      .toPromise()
      .then((res: any) => res.data);

    // Safe check
    const series = response['Weekly Adjusted Time Series'];

    if (!series) {
      throw new HttpException(
        BadRequestResponseDto.create(
          stockMessage.marketWeeklyAdjustedFailed,
          'Bad Request',
          HttpStatus.BAD_REQUEST,
        ),
        HttpStatus.BAD_REQUEST,
      );
    }

    const raw = {
      metaData: {
        Information: response['Meta Data']['1. Information'],
        Symbol: response['Meta Data']['2. Symbol'],
        LastRefreshed: response['Meta Data']['3. Last Refreshed'],
      },
      timeSeriesWeeklyAdjusted: Object.fromEntries(
        Object.entries(series).map(([date, data]: any) => [
          date,
          {
            open: data['1. open'],
            high: data['2. high'],
            low: data['3. low'],
            close: data['4. close'],
            adjustedClose: data['5. adjusted close'],
            volume: data['6. volume'],
            dividendAmount: data['7. dividend amount'],
          },
        ]),
      ),
    };

    return createSuccessResponse(
      raw,
      stockMessage.marketWeeklyAdjustedSuccess,
      StockWeeklyAdjustedResponse,
    );
  }

  async getMarketStockMonthly(
    stockMonthlyDto: StockMonthlyInput,
    res: Response,
  ): Promise<ApiResponseDto<StockMonthlyResponse>> {
    const { ticker } = stockMonthlyDto;
    const key = this.configService.get<string>('ALPHA_KEY');

    const response = await this.http
      .get(this.base, {
        params: {
          function: 'TIME_SERIES_MONTHLY',
          symbol: ticker,
          apikey: key,
        },
      })
      .toPromise()
      .then((res: any) => res.data);

    // Safe check
    const series = response['Monthly Time Series'];

    if (!series) {
      throw new HttpException(
        BadRequestResponseDto.create(
          stockMessage.marketMonthlyFailed,
          'Bad Request',
          HttpStatus.BAD_REQUEST,
        ),
        HttpStatus.BAD_REQUEST,
      );
    }

    const raw = {
      metaData: {
        Information: response['Meta Data']['1. Information'],
        Symbol: response['Meta Data']['2. Symbol'],
        LastRefreshed: response['Meta Data']['3. Last Refreshed'],
      },
      timeSeriesMonthly: Object.fromEntries(
        Object.entries(series).map(([date, data]: any) => [
          date,
          {
            open: data['1. open'],
            high: data['2. high'],
            low: data['3. low'],
            close: data['4. close'],
            volume: data['5. volume'],
          },
        ]),
      ),
    };

    return createSuccessResponse(
      raw,
      stockMessage.marketMonthlySuccess,
      StockMonthlyResponse,
    );
  }

  async getMarketStockMonthlyAdjust(
    stockMonthlyDto: StockMonthlyAdjustedInput,
    res: Response,
  ): Promise<ApiResponseDto<StockMonthlyAdjustedResponse>> {
    const { ticker } = stockMonthlyDto;
    const key = this.configService.get<string>('ALPHA_KEY');

    const response = await this.http
      .get(this.base, {
        params: {
          function: 'TIME_SERIES_MONTHLY_ADJUSTED',
          symbol: ticker,
          apikey: key,
        },
      })
      .toPromise()
      .then((res: any) => res.data);

    // Safe check
    const series = response['Monthly Adjusted Time Series'];

    if (!series) {
      throw new HttpException(
        BadRequestResponseDto.create(
          stockMessage.marketMonthlyAdjustedFailed,
          'Bad Request',
          HttpStatus.BAD_REQUEST,
        ),
        HttpStatus.BAD_REQUEST,
      );
    }

    const raw = {
      metaData: {
        Information: response['Meta Data']['1. Information'],
        Symbol: response['Meta Data']['2. Symbol'],
        LastRefreshed: response['Meta Data']['3. Last Refreshed'],
      },
      timeSeriesMonthlyAdjusted: Object.fromEntries(
        Object.entries(series).map(([date, data]: any) => [
          date,
          {
            open: data['1. open'],
            high: data['2. high'],
            low: data['3. low'],
            close: data['4. close'],
            adjustedClose: data['5. adjusted close'],
            volume: data['6. volume'],
            dividendAmount: data['7. dividend amount'],
          },
        ]),
      ),
    };

    return createSuccessResponse(
      raw,
      stockMessage.marketMonthlyAdjustedSuccess,
      StockMonthlyAdjustedResponse,
    );
  }   
}
