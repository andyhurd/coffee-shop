import type { z } from "zod";
import {
  createConnectionError,
  createRequestFailedError,
} from "@coffee-shop/api/domain";
import type { ApiResult, HttpEndpointSpec } from "@coffee-shop/api/domain";

export type RequestOptions<TSpec extends HttpEndpointSpec> = {
  schemas: {
    success: z.ZodType<TSpec["success"]["body"]>;
    error: z.ZodType<TSpec["error"]["body"]>;
  };
  operationName?: string;
};

type EndpointResult<TSpec extends HttpEndpointSpec> = ApiResult<
  TSpec["success"]["body"],
  TSpec["error"]["body"]
>;

export const request = async <TSpec extends HttpEndpointSpec>(
  input: RequestInfo | URL,
  init: RequestInit = {},
  { schemas, operationName = "complete request" }: RequestOptions<TSpec>,
): Promise<EndpointResult<TSpec>> => {
  const headers = new Headers(init.headers);
  if (init.body !== undefined && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  const defaultErrorMessage = `Could not ${operationName}. Please try again.`;

  try {
    const response = await fetch(input, {
      ...init,
      headers,
    });

    const text = await response.text();
    let data: unknown = null;
    if (text) {
      try {
        data = JSON.parse(text);
      } catch {
        data = null;
      }
    }

    if (!response.ok) {
      const parsedError = schemas.error.safeParse(data);
      if (!parsedError.success) {
        return {
          ok: false,
          data: createRequestFailedError(defaultErrorMessage),
        };
      }

      return {
        ok: false,
        data: parsedError.data,
      };
    }

    const parsedBody = schemas.success.safeParse(data);
    if (!parsedBody.success) {
      return {
        ok: false,
        data: createRequestFailedError(defaultErrorMessage),
      };
    }

    return { ok: true, data: parsedBody.data };
  } catch {
    return {
      ok: false,
      data: createConnectionError(defaultErrorMessage),
    };
  }
};
