export const contactKeys = {
  all: ["contacts"] as const,
  list: (kind: string, q: string) => [...contactKeys.all, "list", kind, q] as const,
  detail: (id: number) => [...contactKeys.all, "detail", id] as const,
};
