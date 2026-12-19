import { daily, defineSchedule, registerWorkflows } from "@lovable.dev/workflows-sdk";
import { salesManager } from "./sales-manager";

const everySixHours = defineSchedule({
  id: "sales-manager-every-6-hours",
  workflow: salesManager,
  cadence: daily({ at: [1, 7, 13, 19] }),
  timeZone: "Europe/Athens",
  input: {},
  overlapPolicy: "skip",
});

export default registerWorkflows({ workflows: [salesManager], triggers: [everySixHours] });
