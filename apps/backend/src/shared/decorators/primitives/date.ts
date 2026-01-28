import { applyDecorators } from "@nestjs/common";
import { ApiProperty } from "@nestjs/swagger";
import { Transform } from "class-transformer";
import { DateTime as LuxonDateTime } from "luxon";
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
          return LuxonDateTime.fromMillis(value);
        }
        if (typeof value === "string") {
          return LuxonDateTime.fromISO(value);
        }
        if (value instanceof Date) {
          return LuxonDateTime.fromJSDate(value);
        }
        if (value instanceof LuxonDateTime) {
          return value;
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
        if (value instanceof LuxonDateTime) {
          return value.toMillis();
        }
        if (value instanceof Date) {
          return value.getTime();
        }
        return null;
      },
      { toPlainOnly: true }
    )
  );

  return applyDecorators(...decorators);
};
