import { initBotId } from "botid/client/core";

// Basic BotID only. Deep Analysis is a paid check and stays off.
const basic = { advancedOptions: { checkLevel: "basic" as const } };

initBotId({
  protect: [
    { path: "/no-tech-kings/volunteer", method: "POST", ...basic },
    { path: "/no-tech-kings", method: "POST", ...basic },
  ],
});
