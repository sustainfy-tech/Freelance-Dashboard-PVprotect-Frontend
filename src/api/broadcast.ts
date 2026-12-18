import { apiRequest } from "./http";

export type BroadcastAudience =
  | "clients"
  | "technicians"
  | "free_clients"
  | "free_technicians"
  | "all";

export interface BroadcastResult {
  total: number;
  delivered: number;
  withoutNotificationToken: number;
  failed: number;
}

export function sendBroadcast(message: string, audience: BroadcastAudience) {
  return apiRequest<BroadcastResult>("/api/v1/admin/broadcast", {
    method: "POST",
    body: { message, audience },
  });
}
