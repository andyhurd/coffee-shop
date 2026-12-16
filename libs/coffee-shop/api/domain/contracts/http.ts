import { z } from "zod";

export const createErrorResponseSchema = <
  TCode extends string,
  TDetails extends z.ZodTypeAny = z.ZodOptional<z.ZodUnknown>,
>(
  code: TCode,
  detailsSchema: TDetails = z.unknown().optional() as unknown as TDetails,
) =>
  z.object({
    error: z.string(),
    code: z.literal(code),
    details: detailsSchema,
  });

export const RequestFailedErrorResponseSchema =
  createErrorResponseSchema("REQUEST_FAILED");
export type RequestFailedErrorResponse = z.infer<
  typeof RequestFailedErrorResponseSchema
>;

export const ValidationErrorResponseSchema =
  createErrorResponseSchema("VALIDATION_ERROR");
export type ValidationErrorResponse = z.infer<
  typeof ValidationErrorResponseSchema
>;

export const EntityNotFoundErrorResponseSchema =
  createErrorResponseSchema("ENTITY_NOT_FOUND");
export type EntityNotFoundErrorResponse = z.infer<
  typeof EntityNotFoundErrorResponseSchema
>;

export const ConnectionErrorResponseSchema =
  createErrorResponseSchema("CONNECTION_ERROR");
export type ConnectionErrorResponse = z.infer<
  typeof ConnectionErrorResponseSchema
>;

export const createRequestFailedError = (
  error: string,
): RequestFailedErrorResponse => ({
  error,
  code: "REQUEST_FAILED",
});

export const createConnectionError = (
  error: string,
): ConnectionErrorResponse => ({
  error,
  code: "CONNECTION_ERROR",
});

export const ApiErrorResponseSchema = z.object({
  error: z.string(),
  code: z.string(),
  details: z.unknown().optional(),
});

export type ApiErrorResponse<TDetails = unknown> = Omit<
  z.infer<typeof ApiErrorResponseSchema>,
  "details"
> & {
  details?: TDetails;
};

export type ApiResult<
  TSuccess,
  TError extends ApiErrorResponse = ApiErrorResponse,
> =
  | { ok: true; data: TSuccess }
  | {
      ok: false;
      data: TError | RequestFailedErrorResponse | ConnectionErrorResponse;
    };

export type HttpResponseSpec<
  TStatus extends number = number,
  TBody = unknown,
> = {
  status: TStatus;
  body: TBody;
};

export type HttpEndpointSpec<
  TSuccess extends HttpResponseSpec = HttpResponseSpec,
  TError extends HttpResponseSpec<number, ApiErrorResponse> = HttpResponseSpec<
    number,
    ApiErrorResponse
  >,
> = {
  success: TSuccess;
  error: TError;
};

export type RequestFailedErrorHttpResponse = HttpResponseSpec<
  500,
  RequestFailedErrorResponse
>;
export type ValidationErrorHttpResponse = HttpResponseSpec<
  400,
  ValidationErrorResponse
>;
export type EntityNotFoundErrorHttpResponse = HttpResponseSpec<
  404,
  EntityNotFoundErrorResponse
>;
