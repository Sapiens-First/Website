import { initBotId } from "botid/client/core";

const basic = { advancedOptions: { checkLevel: "basic" as const } };

initBotId({
  protect: [
    { path: "/no-tech-kings/volunteer", method: "POST", ...basic },
    { path: "/no-tech-kings", method: "POST", ...basic },
    { path: "/no-tech-kings/act", method: "POST", ...basic },
    { path: "/campaigns/*", method: "POST", ...basic },
    { path: "/", method: "POST", ...basic },
    { path: "/circle", method: "POST", ...basic },
    { path: "/fellowship", method: "POST", ...basic },
    { path: "/human-charter", method: "POST", ...basic },
  ],
});
