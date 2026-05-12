import { env } from "@/src/config/env";
import { OrderPayload, OrderResponse } from "@/src/models";
import { delay } from "../utils/mock";
import { api } from "./client";
import { MOCK_ORDER_SUCCESS } from "./mocks/data";

export const submitOrder = async (
  payload: OrderPayload,
): Promise<OrderResponse> => {
  if (env.ENV !== "production") {
    await delay(1000);
    return { ...MOCK_ORDER_SUCCESS, status: "confirmed" };
  }
  return api.post<OrderResponse>("/api/v1/orders", payload);
};
