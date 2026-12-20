import { getApiOrigin } from "@/lib/storefront-api";

export type CustomerProfile = {
  id: number; email: string; fullName: string;
  phone?: string | null; address?: string | null; city?: string | null;
  state?: string | null; pincode?: string | null; landmark?: string | null;
};
export type CustomerOrder = {
  orderCode: string;
  createdAt: string;
  paymentStatus: string;
  fulfillmentStatus: string;
  totalRupees: number;
};
export class CustomerApiError extends Error {
  constructor(
    message: string,
    public status: number,
    public code?: string,
  ) {
    super(message);
  }
}
export async function customerRequest<T>(
  path: string,
  body?: unknown,
): Promise<T> {
  const headers: Record<string, string> = {};
  if (body !== undefined) {
    const response = await fetch(getApiOrigin() + "/api/v1/customer/csrf", {
      credentials: "include",
      cache: "no-store",
    });
    if (!response.ok)
      throw new CustomerApiError(
        "Security check unavailable. Please try again.",
        response.status,
      );
    const csrf = (await response.json()) as {
      token: string;
      headerName: string;
    };
    headers[csrf.headerName] = csrf.token;
    headers["Content-Type"] = "application/json";
  }
  const response = await fetch(getApiOrigin() + "/api/v1/customer" + path, {
    method: body === undefined ? "GET" : "POST",
    headers,
    credentials: "include",
    cache: "no-store",
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok)
    throw new CustomerApiError(
      data.error ||
        data.detail ||
        "We could not complete this request. Please try again.",
      response.status,
      typeof data.code === "string" ? data.code : undefined,
    );
  return data as T;
}
