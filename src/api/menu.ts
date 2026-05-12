import { env } from "@/src/config/env";
import { MenuResponse } from "@/src/models";
import { delay, maybeFail } from "../utils/mock";
import { api } from "./client";
import { MOCK_MENU } from "./mocks/data";

export const fetchMenu = async (tableId: string): Promise<MenuResponse> => {
  if (env.ENV !== "production") {
    await delay(800);
    maybeFail(0.05); // 5% chance of network error for testing
    return MOCK_MENU;
  }
  return api.get<MenuResponse>("/api/v1/menu", { table_id: tableId });
};
