import { createServerFn } from "@tanstack/react-start";
import { gatewayFetch, type PaddleEnv } from "@/lib/paddle.server";

const ALLOWED = new Set(["standard_early", "standard_regular", "premium_early", "premium_regular"]);

export const resolvePaddlePrice = createServerFn({ method: "GET" })
  .inputValidator((data: { priceId: string; environment: PaddleEnv }) => {
    if (!ALLOWED.has(data.priceId)) throw new Error("Unknown price");
    if (data.environment !== "sandbox" && data.environment !== "live") throw new Error("Bad environment");
    return data;
  })
  .handler(async ({ data }) => {
    const response = await gatewayFetch(data.environment, `/prices?external_id=${encodeURIComponent(data.priceId)}`);
    if (!response.ok) throw new Error(`Price lookup failed [${response.status}]`);
    const result = await response.json();
    if (!result.data?.length) throw new Error("Price not found");
    return result.data[0].id as string;
  });
