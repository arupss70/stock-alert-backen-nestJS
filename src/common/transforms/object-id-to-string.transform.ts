import { Transform } from 'class-transformer';

interface TransformParams {
  obj: Record<string, unknown>;
  key: string;
}

export const ObjectIdToString: () => PropertyDecorator = () =>
  Transform(({ obj, key }: TransformParams) => obj[key]?.toString(), {
    toClassOnly: true,
  });
