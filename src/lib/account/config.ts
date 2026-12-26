/**
 * There is no real sign-in yet: nothing checks that an email belongs to the
 * person typing it. So signing in is a demo with sample orders, for working on
 * the pages, and it is switched off on the live site. Customers open an order
 * with the private link they are given when they place it.
 */
export const ACCOUNT_DEMO = process.env.NODE_ENV !== "production";
export const SESSION_COOKIE_NAME = "lp_auth_session";
