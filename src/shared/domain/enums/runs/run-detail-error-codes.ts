export const RunDetailErrorCode = {
  NotFound: "not_found",
  NotImplemented: "not_implemented",
} as const;
export type RunDetailErrorCode =
  (typeof RunDetailErrorCode)[keyof typeof RunDetailErrorCode];
