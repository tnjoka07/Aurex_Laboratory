import type { Route } from "../types";

export function routeHref(route: Route): string {
  const base = import.meta.env.BASE_URL;
  return route === "home" ? base : `${base}${route}/`;
}
