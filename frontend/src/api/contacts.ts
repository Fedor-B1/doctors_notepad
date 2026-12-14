import type { Contact, ContactCreate, ContactUpdate } from "../types/contacts";

const API_URL = import.meta.env.VITE_API_URL ?? "/api";

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });

  if (!res.ok) {
    let detail = `HTTP ${res.status}`;
    try {
      const body = await res.json();
      if (body?.detail) {
        detail = typeof body.detail === "string" ? body.detail : JSON.stringify(body.detail);
      }
    } catch {
      /* ignore */
    }
    throw new Error(detail);
  }

  if (res.status === 204) return undefined as T;
  return res.json() as Promise<T>;
}

export interface ContactFilters {
  kind?: "all" | "doctor" | "pharmacy";
  q?: string;
}

function buildQuery(filters: ContactFilters): string {
  const params = new URLSearchParams();
  if (filters.kind && filters.kind !== "all") params.set("kind", filters.kind);
  if (filters.q && filters.q.trim()) params.set("q", filters.q.trim());
  const s = params.toString();
  return s ? `?${s}` : "";
}

export const contactsApi = {
  list: (filters: ContactFilters = {}) =>
    request<Contact[]>(`/contacts${buildQuery(filters)}`),
  create: (data: ContactCreate) =>
    request<Contact>("/contacts", { method: "POST", body: JSON.stringify(data) }),
  update: (id: number, data: ContactUpdate) =>
    request<Contact>(`/contacts/${id}`, { method: "PATCH", body: JSON.stringify(data) }),
  remove: (id: number) => request<void>(`/contacts/${id}`, { method: "DELETE" }),
};
