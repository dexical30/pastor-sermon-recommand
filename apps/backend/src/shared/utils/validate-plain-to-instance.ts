import { ClassConstructor, plainToInstance } from "class-transformer";
import { validateOrReject } from "class-validator";

export const validatePlainToInstance = async <
  T,
  R extends ClassConstructor<object>,
>(
  instance: T,
  dto: R
) => {
  const validated = plainToInstance(dto, instance, {
    enableImplicitConversion: false,
  }) as InstanceType<R>;
  await validateOrReject(validated);
  return validated;
};
