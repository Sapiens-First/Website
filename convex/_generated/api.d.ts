/* eslint-disable */
/**
 * Generated `api` utility.
 *
 * THIS CODE IS AUTOMATICALLY GENERATED.
 *
 * To regenerate, run `npx convex dev`.
 * @module
 */

import type * as admin from "../admin.js";
import type * as assignmentUsers from "../assignmentUsers.js";
import type * as atlas from "../atlas.js";
import type * as audiences from "../audiences.js";
import type * as auth from "../auth.js";
import type * as clock from "../clock.js";
import type * as crons from "../crons.js";
import type * as discord from "../discord.js";
import type * as expenses from "../expenses.js";
import type * as forms from "../forms.js";
import type * as friendsOfTheMovement from "../friendsOfTheMovement.js";
import type * as gifts from "../gifts.js";
import type * as http from "../http.js";
import type * as importRecords from "../importRecords.js";
import type * as intake from "../intake.js";
import type * as model from "../model.js";
import type * as notifs from "../notifs.js";
import type * as profiles from "../profiles.js";
import type * as progress from "../progress.js";
import type * as supporters from "../supporters.js";
import type * as users from "../users.js";

import type {
  ApiFromModules,
  FilterApi,
  FunctionReference,
} from "convex/server";

declare const fullApi: ApiFromModules<{
  admin: typeof admin;
  assignmentUsers: typeof assignmentUsers;
  atlas: typeof atlas;
  audiences: typeof audiences;
  auth: typeof auth;
  clock: typeof clock;
  crons: typeof crons;
  discord: typeof discord;
  expenses: typeof expenses;
  forms: typeof forms;
  friendsOfTheMovement: typeof friendsOfTheMovement;
  gifts: typeof gifts;
  http: typeof http;
  importRecords: typeof importRecords;
  intake: typeof intake;
  model: typeof model;
  notifs: typeof notifs;
  profiles: typeof profiles;
  progress: typeof progress;
  supporters: typeof supporters;
  users: typeof users;
}>;

/**
 * A utility for referencing Convex functions in your app's public API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = api.myModule.myFunction;
 * ```
 */
export declare const api: FilterApi<
  typeof fullApi,
  FunctionReference<any, "public">
>;

/**
 * A utility for referencing Convex functions in your app's internal API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = internal.myModule.myFunction;
 * ```
 */
export declare const internal: FilterApi<
  typeof fullApi,
  FunctionReference<any, "internal">
>;

export declare const components: {
  auth: import("@convex-dev/auth/_generated/component.js").ComponentApi<"auth">;
  authGoogle: import("@convex-dev/auth/components/google/_generated/component.js").ComponentApi<"authGoogle">;
};
