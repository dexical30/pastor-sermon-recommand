import { applyDecorators } from "@nestjs/common";
import { ApiProperty, ApiPropertyOptions } from "@nestjs/swagger";
import { IsNotEmpty, IsNumber, IsString, IsUUID } from "class-validator";

interface IDOptions {
  type?: "string" | "number" | "uuid";
}

export const ID = ({
  description,
  example,
  required,
  type = "number",
}: ApiPropertyOptions & IDOptions) => {
  const decorators = [
    ApiProperty({
      description,
      example,
      required,
    }),
  ];

  switch (type) {
    case "string":
      decorators.push(IsString());
      break;
    case "number":
      decorators.push(IsNumber());
      break;
    case "uuid":
      decorators.push(IsUUID());
      break;
  }

  if (required) {
    decorators.push(IsNotEmpty({ message: "This field is required" }));
  }

  return applyDecorators(...decorators);
};
