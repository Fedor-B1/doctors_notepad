import { useState } from "react";
import { Button } from "../Button";
import type { Contact, ContactCreate, ContactKind } from "../../types/contacts";
import styles from "./index.module.css";

interface ContactFormProps {
  initial?: Partial<Contact>;
  submitLabel: string;
  onSubmit: (data: ContactCreate) => void;
  onCancel: () => void;
  isSubmitting?: boolean;
}

export function ContactForm({
  initial,
  submitLabel,
  onSubmit,
  onCancel,
  isSubmitting = false,
}: ContactFormProps) {
  const [kind, setKind] = useState<ContactKind>(initial?.kind ?? "doctor");
  const [name, setName] = useState(initial?.name ?? "");
  const [specialty, setSpecialty] = useState(initial?.specialty ?? "");
  const [phone, setPhone] = useState(initial?.phone ?? "");
  const [address, setAddress] = useState(initial?.address ?? "");
  const [hours, setHours] = useState(initial?.hours ?? "");
  const [notes, setNotes] = useState(initial?.notes ?? "");
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: { preventDefault: () => void }) => {
    e.preventDefault();
    const trimmedName = name.trim();
    if (!trimmedName) {
      setError("Название обязательно (ФИО врача или название аптеки)");
      return;
    }
    if (trimmedName.length > 200) {
      setError("Максимум 200 символов");
      return;
    }
    setError(null);
    onSubmit({
      kind,
      name: trimmedName,
      specialty: specialty.trim(),
      phone: phone.trim(),
      address: address.trim(),
      hours: hours.trim(),
      notes: notes.trim(),
    });
  };

  return (
    <form className={styles.form} onSubmit={handleSubmit}>
      <div className={styles.field}>
        <span className={styles.label}>Тип записи</span>
        <div className={styles.segmented} role="radiogroup" aria-label="Тип записи">
          <button
            type="button"
            className={`${styles.segment} ${kind === "doctor" ? styles.activeDoctor : ""}`}
            onClick={() => setKind("doctor")}
            role="radio"
            aria-checked={kind === "doctor"}
          >
            Врач
          </button>
          <button
            type="button"
            className={`${styles.segment} ${kind === "pharmacy" ? styles.activePharmacy : ""}`}
            onClick={() => setKind("pharmacy")}
            role="radio"
            aria-checked={kind === "pharmacy"}
          >
            Аптека
          </button>
        </div>
      </div>

      <label className={styles.field}>
        <span className={styles.label}>
          {kind === "doctor" ? "ФИО врача *" : "Название аптеки *"}
        </span>
        <input
          className={styles.input}
          value={name}
          onChange={(e) => {
            setName(e.target.value);
            if (error) setError(null);
          }}
          placeholder={kind === "doctor" ? "Иванова Мария Петровна" : "Аптека «Здоровье»"}
          maxLength={200}
          autoFocus
        />
        {error && <span className={styles.error}>{error}</span>}
      </label>

      {kind === "doctor" && (
        <label className={styles.field}>
          <span className={styles.label}>Специальность</span>
          <input
            className={styles.input}
            value={specialty}
            onChange={(e) => setSpecialty(e.target.value)}
            placeholder="Терапевт, кардиолог, стоматолог…"
            maxLength={120}
          />
        </label>
      )}

      <div className={styles.grid}>
        <label className={styles.field}>
          <span className={styles.label}>Телефон</span>
          <input
            className={styles.input}
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+7 (900) 123-45-67"
            maxLength={50}
            inputMode="tel"
          />
        </label>
        <label className={styles.field}>
          <span className={styles.label}>Часы работы</span>
          <input
            className={styles.input}
            value={hours}
            onChange={(e) => setHours(e.target.value)}
            placeholder="Пн–Пт 9:00–18:00, Сб 10:00–15:00"
            maxLength={200}
          />
        </label>
      </div>

      <label className={styles.field}>
        <span className={styles.label}>Адрес</span>
        <input
          className={styles.input}
          value={address}
          onChange={(e) => setAddress(e.target.value)}
          placeholder="г. Москва, ул. Ленина, д. 5, каб. 210"
          maxLength={300}
        />
      </label>

      <label className={styles.field}>
        <span className={styles.label}>Заметки</span>
        <textarea
          className={styles.textarea}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Например: запись по предварительному телефону, выходной — воскресенье"
          maxLength={2000}
          rows={3}
        />
      </label>

      <div className={styles.actions}>
        <Button type="button" variant="secondary" onClick={onCancel}>
          Отмена
        </Button>
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Сохранение..." : submitLabel}
        </Button>
      </div>
    </form>
  );
}
