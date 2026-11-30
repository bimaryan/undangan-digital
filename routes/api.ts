export type HttpMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

export type ApiRoute = {
  group: "auth" | "admin" | "undangan" | "media" | "rsvp" | "calendar";
  path: string;
  methods: HttpMethod[];
  file: string;
};

export const API_ROUTES: ApiRoute[] = [
  {
    group: "auth",
    path: "/auth/login",
    methods: ["POST"],
    file: "app/api/auth/login/route.ts",
  },
  {
    group: "auth",
    path: "/auth/register",
    methods: ["POST"],
    file: "app/api/auth/register/route.ts",
  },
  {
    group: "auth",
    path: "/auth/logout",
    methods: ["POST"],
    file: "app/api/auth/logout/route.ts",
  },
  {
    group: "admin",
    path: "/admin/account/password",
    methods: ["POST"],
    file: "app/api/admin/account/password/route.ts",
  },
  {
    group: "admin",
    path: "/admin/account/logout-all",
    methods: ["POST"],
    file: "app/api/admin/account/logout-all/route.ts",
  },
  {
    group: "admin",
    path: "/admin/tenants",
    methods: ["GET", "POST", "DELETE"],
    file: "app/api/admin/tenants/route.ts",
  },
  {
    group: "admin",
    path: "/admin/undangan",
    methods: ["GET", "POST", "PATCH"],
    file: "app/api/admin/undangan/route.ts",
  },
  {
    group: "admin",
    path: "/admin/u/{slug}",
    methods: ["GET", "POST", "PUT", "DELETE"],
    file: "app/api/admin/u/[slug]/route.ts",
  },
  {
    group: "undangan",
    path: "/upload",
    methods: ["POST"],
    file: "app/api/upload/route.ts",
  },
  {
    group: "undangan",
    path: "/rsvp",
    methods: ["POST"],
    file: "app/api/rsvp/route.ts",
  },
  {
    group: "media",
    path: "/media/{id}",
    methods: ["GET"],
    file: "app/api/media/[id]/route.ts",
  },
  {
    group: "calendar",
    path: "/calendar/{slug}",
    methods: ["GET"],
    file: "app/api/calendar/[slug]/route.ts",
  },
];

export function findApiRoute(path: string, method: string): ApiRoute | undefined {
  const normalizedMethod = method.toUpperCase() as HttpMethod;
  return API_ROUTES.find(
    (route) => route.path === path && route.methods.includes(normalizedMethod)
  );
}
