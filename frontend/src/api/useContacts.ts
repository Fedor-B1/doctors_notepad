import { useQuery } from "@tanstack/react-query";
import { contactsApi, type ContactFilters } from "./contacts";
import { contactKeys } from "./contactKeys";

export function useContacts(filters: ContactFilters) {
  const kind = filters.kind ?? "all";
  const q = (filters.q ?? "").trim();

  return useQuery({
    queryKey: contactKeys.list(kind, q),
    queryFn: () => contactsApi.list({ kind, q }),
  });
}
