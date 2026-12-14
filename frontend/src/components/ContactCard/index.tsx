import type { Contact, ContactKind } from "../../types/contacts";
import styles from "./index.module.css";

interface ContactCardProps {
  contact: Contact;
  onEdit: (contact: Contact) => void;
  onDelete: (contact: Contact) => void;
}

const KIND_LABELS: Record<ContactKind, string> = {
  doctor: "Врач",
  pharmacy: "Аптека",
};

export function ContactCard({ contact, onEdit, onDelete }: ContactCardProps) {
  return (
    <article className={styles.card}>
      <div className={styles.head}>
        <span className={`${styles.kind} ${contact.kind === "doctor" ? styles.doctor : styles.pharmacy}`}>
          {KIND_LABELS[contact.kind]}
        </span>
        <h3 className={styles.name}>{contact.name}</h3>
        {contact.specialty && <span className={styles.specialty}>{contact.specialty}</span>}
      </div>

      <dl className={styles.details}>
        {contact.phone && (
          <div className={styles.row}>
            <dt aria-label="Телефон">📞</dt>
            <dd>
              <a className={styles.phone} href={`tel:${contact.phone.replace(/[^\d+]/g, "")}`}>
                {contact.phone}
              </a>
            </dd>
          </div>
        )}
        {contact.address && (
          <div className={styles.row}>
            <dt aria-label="Адрес">📍</dt>
            <dd>{contact.address}</dd>
          </div>
        )}
        {contact.hours && (
          <div className={styles.row}>
            <dt aria-label="Часы работы">🕒</dt>
            <dd>{contact.hours}</dd>
          </div>
        )}
      </dl>

      {contact.notes && <p className={styles.notes}>{contact.notes}</p>}

      <div className={styles.actions}>
        <button
          className={styles.actionButton}
          onClick={() => onEdit(contact)}
          aria-label="Редактировать"
          title="Редактировать"
          type="button"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M12 20h9" />
            <path d="M16.5 3.5a2.121 2.121 0 013 3L7 19l-4 1 1-4L16.5 3.5z" />
          </svg>
        </button>
        <button
          className={`${styles.actionButton} ${styles.danger}`}
          onClick={() => onDelete(contact)}
          aria-label="Удалить"
          title="Удалить"
          type="button"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M3 6h18" />
            <path d="M8 6V4a2 2 0 012-2h4a2 2 0 012 2v2" />
            <path d="M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6" />
          </svg>
        </button>
      </div>
    </article>
  );
}
