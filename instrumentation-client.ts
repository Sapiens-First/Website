import { initBotId } from "botid/client/core";

const basic = { advancedOptions: { checkLevel: "basic" as const } };

initBotId({
  protect: [
    { path: "/action/take-action", method: "POST", ...basic },
    { path: "/action/progress", method: "POST", ...basic },
    { path: "/campaigns/*", method: "POST", ...basic },
    { path: "/", method: "POST", ...basic },
    { path: "/circle", method: "POST", ...basic },
    { path: "/fellowship", method: "POST", ...basic },
    { path: "/human-charter", method: "POST", ...basic },
  ],
});
