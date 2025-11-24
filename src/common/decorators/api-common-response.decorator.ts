import { applyDecorators, Type } from '@nestjs/common';
import { ApiResponse, ApiExtraModels, getSchemaPath } from '@nestjs/swagger';
import { ApiResponseDto } from '../dto/api-response.dto';

export type ModelType = Type<unknown> | [Type<unknown>];

export const ApiCommonResponse = (
  model: ModelType,
  statusCode = 200,
  message = 'Success',
) => {
  const isArray = Array.isArray(model);
  const actualModel = isArray ? model[0] : model;

  return applyDecorators(
    ApiExtraModels(ApiResponseDto, actualModel),
    ApiResponse({
      status: statusCode,
      description: message,
      schema: {
        allOf: [
          { $ref: getSchemaPath(ApiResponseDto) },
          {
            properties: {
              statusCode: {
                type: 'number',
                example: statusCode,
              },
              data: isArray
                ? {
                    type: 'array',
                    items: { $ref: getSchemaPath(actualModel) },
                  }
                : { $ref: getSchemaPath(actualModel) },
              success: {
                type: 'boolean',
                example: true,
              },
              statusMessage: {
                type: 'string',
                example: message,
              },
            },
          },
        ],
      },
    }),
  );
};