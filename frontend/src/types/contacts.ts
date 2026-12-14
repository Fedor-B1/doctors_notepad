export type ContactKind = "doctor" | "pharmacy";

export interface Contact {
  id: number;
  kind: ContactKind;
  name: string;
  specialty: string;
  phone: string;
  address: string;
  hours: string;
  notes: string;
  created_at: string;
  updated_at: string;
}

export interface ContactCreate {
  kind: ContactKind;
  name: string;
  specialty?: string;
  phone?: string;
  address?: string;
  hours?: string;
  notes?: string;
}

export type ContactUpdate = Partial<ContactCreate>;
