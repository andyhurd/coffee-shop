import { z } from "zod";
import type {
  HttpEndpointSpec,
  HttpResponseSpec,
  ValidationErrorHttpResponse,
} from "@coffee-shop/api/domain";
import { validationErrorResponse } from "./errorResponses";

export type TypedResponse<TSpec extends HttpResponseSpec | HttpEndpointSpec> =
  Response & {
    readonly __responseSpec?: TSpec extends HttpEndpointSpec
      ? TSpec["success"] | TSpec["error"]
      : TSpec;
  };

export const jsonResponse = <TSpec extends HttpResponseSpec>(
  spec: TSpec,
): TypedResponse<TSpec> =>
  Response.json(spec.body, { status: spec.status }) as TypedResponse<TSpec>;

export type ParsedBodyResult<TBody> =
  | { ok: true; data: TBody }
  | {
      ok: false;
      error: ValidationErrorHttpResponse;
    };

export const parseValidatedBody = async <TBody>(
  request: Request,
  schema: z.ZodType<TBody>,
): Promise<ParsedBodyResult<TBody>> => {
  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return {
      ok: false,
      error: validationErrorResponse("Invalid JSON body"),
    };
  }

  const parsed = schema.safeParse(rawBody);
  if (!parsed.success) {
    return {
      ok: false,
      error: validationErrorResponse(
        "Validation failed",
        z.treeifyError(parsed.error),
      ),
    };
  }

  return { ok: true, data: parsed.data };
};
