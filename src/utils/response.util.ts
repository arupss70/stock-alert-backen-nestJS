import { plainToInstance } from 'class-transformer';
import { ApiResponseDto } from '../common/dto/api-response.dto';

/**
 * Wrap data into a consistent API response shape used across the project.
 * Optionally transform plain objects to class instances for correct Swagger/DTO mapping.
 */
export function createSuccessResponse<T, D = T>(
  data: T,
  statusMessage = 'Operation successful',
  dtoClass: { new (): D },
): ApiResponseDto<D> {
  const transformedData = plainToInstance(dtoClass, data, {
    excludeExtraneousValues: true, // <-- THIS IS THE FIX
  });

  return {
    success: true,
    statusMessage,
    data: transformedData,
  } as ApiResponseDto<D>;
}

export function createErrorResponse<T = any>(
  message: string,
  data: T | null = null,
): ApiResponseDto<T | null> {
  return {
    success: false,
    statusMessage: message,
    data,
  } as ApiResponseDto<T | null>;
}
