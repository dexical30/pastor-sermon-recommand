import { applyDecorators } from "@nestjs/common";
import { ApiProperty } from "@nestjs/swagger";
import { Transform } from "class-transformer";
import { isValid, parseISO } from "date-fns";
import { ApiPropertyOptions } from "./types";

interface DateOptions {}

export const DateTime = ({
  description,
  required,
}: ApiPropertyOptions & DateOptions) => {
  const decorators: PropertyDecorator[] = [];

  decorators.push(
    ApiProperty({
      description,
      example: Date.now(),
      required,
      type: "number",
    })
  );

  /**
   * deserialization 시 unixtime 을 LuxonDateTime 로 변환
   */
  decorators.push(
    Transform(
      ({ value }) => {
        if (value === null || value === undefined) {
          return null;
        }
        if (typeof value === "number") {
          const date = new Date(value);
          return isValid(date) ? date : null;
        }
        if (typeof value === "string") {
          const date = parseISO(value);
          return isValid(date) ? date : null;
        }
        if (value instanceof Date) {
          return isValid(value) ? value : null;
        }
        return null;
      },
      { toClassOnly: true }
    )
  );

  /**
   * serialization 시 LuxonDateTime 을 unixtime 으로 변환
   */
  decorators.push(
    Transform(
      ({ value }) => {
        if (value instanceof Date) {
          return value.getTime();
        }
        if (typeof value === "number") {
          return value;
        }
        if (typeof value === "string") {
          const date = parseISO(value);
          return isValid(date) ? date.getTime() : null;
        }
        return null;
      },
      { toPlainOnly: true }
    )
  );

  return applyDecorators(...decorators);
};
