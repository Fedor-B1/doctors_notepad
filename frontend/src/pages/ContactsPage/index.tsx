import { useState } from "react";
import { contactsApi } from "../../api/contacts";
import { useContacts } from "../../api/useContacts";
import type { Contact, ContactCreate } from "../../types/contacts";
import { AppLayout } from "../../layouts/AppLayout";
import { Button } from "../../components/Button";
import { ContactList } from "../../components/ContactList";
import { ContactForm } from "../../components/ContactForm";
import { Modal } from "../../components/Modal";
import { Spinner } from "../../components/Spinner";
import { EmptyState } from "../../components/EmptyState";
import { ErrorBanner } from "../../components/ErrorBanner";
import styles from "./index.module.css";

type ModalState =
  | { type: "none" }
  | { type: "add" }
  | { type: "edit"; contact: Contact }
  | { type: "delete"; contact: Contact };

type FilterKind = "all" | "doctor" | "pharmacy";

const FILTERS: { value: FilterKind; label: string }[] = [
  { value: "all", label: "Все" },
  { value: "doctor", label: "Врачи" },
  { value: "pharmacy", label: "Аптеки" },
];

export default function ContactsPage() {
  const [error, setError] = useState<string | null>(null);
  const [modal, setModal] = useState<ModalState>({ type: "none" });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [kind, setKind] = useState<FilterKind>("all");
  const [search, setSearch] = useState("");

  const { data: contacts = [], isLoading, refetch } = useContacts({ kind, q: search });

  const closeModal = () => setModal({ type: "none" });

  const handleCreate = async (data: ContactCreate) => {
    setIsSubmitting(true);
    try {
      await contactsApi.create(data);
      refetch();
      closeModal();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Не удалось создать запись");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleUpdate = async (id: number, data: ContactCreate) => {
    setIsSubmitting(true);
    try {
      await contactsApi.update(id, data);
      refetch();
      closeModal();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Не удалось обновить запись");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (contact: Contact) => {
    setIsSubmitting(true);
    try {
      await contactsApi.remove(contact.id);
      refetch();
      closeModal();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Не удалось удалить запись");
    } finally {
      setIsSubmitting(false);
    }
  };

  const doctors = contacts.filter((c) => c.kind === "doctor").length;
  const pharmacies = contacts.filter((c) => c.kind === "pharmacy").length;
  const isFiltered = kind !== "all" || search.trim().length > 0;

  return (
    <AppLayout
      actions={
        <Button onClick={() => setModal({ type: "add" })}>+ Новая запись</Button>
      }
    >
      <div className={styles.toolbar}>
        <div className={styles.searchWrap}>
          <span className={styles.searchIcon} aria-hidden="true">🔍</span>
          <input
            className={styles.search}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Поиск по имени, специальности, адресу, телефону…"
            aria-label="Поиск"
          />
        </div>
        <div className={styles.tabs} role="tablist" aria-label="Фильтр по типу">
          {FILTERS.map((f) => (
            <button
              key={f.value}
              type="button"
              role="tab"
              aria-selected={kind === f.value}
              className={`${styles.tab} ${kind === f.value ? styles.tabActive : ""}`}
              onClick={() => setKind(f.value)}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      <div className={styles.stats}>
        <div className={styles.stat}>
          <span className={styles.statValue}>{contacts.length}</span>
          <span className={styles.statLabel}>записей</span>
        </div>
        <div className={styles.stat}>
          <span className={`${styles.statValue} ${styles.doctorColor}`}>{doctors}</span>
          <span className={styles.statLabel}>врачей</span>
        </div>
        <div className={styles.stat}>
          <span className={`${styles.statValue} ${styles.pharmacyColor}`}>{pharmacies}</span>
          <span className={styles.statLabel}>аптек</span>
        </div>
      </div>

      {error && <ErrorBanner message={error} onRetry={refetch} />}

      {isLoading ? (
        <Spinner />
      ) : contacts.length === 0 ? (
        isFiltered ? (
          <EmptyState
            icon={
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <circle cx="11" cy="11" r="7" />
                <path d="M21 21l-4.35-4.35" strokeLinecap="round" />
              </svg>
            }
            title="Ничего не найдено"
            description="Попробуйте изменить поисковый запрос или сбросить фильтр."
            action={
              <Button
                variant="secondary"
                onClick={() => {
                  setSearch("");
                  setKind("all");
                }}
              >
                Сбросить фильтры
              </Button>
            }
          />
        ) : (
          <EmptyState
            icon={
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <path d="M4 19.5A2.5 2.5 0 016.5 17H20" />
                <path d="M6.5 2H20v20H6.5A2.5 2.5 0 014 19.5v-15A2.5 2.5 0 016.5 2z" />
              </svg>
            }
            title="Записная книжка пуста"
            description="Добавьте первого врача или аптеку: контакты, адрес и часы работы всегда будут под рукой."
            action={<Button onClick={() => setModal({ type: "add" })}>Добавить запись</Button>}
          />
        )
      ) : (
        <ContactList
          contacts={contacts}
          onEdit={(contact) => setModal({ type: "edit", contact })}
          onDelete={(contact) => setModal({ type: "delete", contact })}
        />
      )}

      <Modal open={modal.type === "add"} title="Новая запись" onClose={closeModal}>
        <ContactForm
          submitLabel="Добавить"
          onSubmit={handleCreate}
          onCancel={closeModal}
          isSubmitting={isSubmitting}
        />
      </Modal>

      <Modal open={modal.type === "edit"} title="Редактировать запись" onClose={closeModal}>
        {modal.type === "edit" && (
          <ContactForm
            initial={modal.contact}
            submitLabel="Сохранить"
            onSubmit={(data) => handleUpdate(modal.contact.id, data)}
            onCancel={closeModal}
            isSubmitting={isSubmitting}
          />
        )}
      </Modal>

      <Modal
        open={modal.type === "delete"}
        title="Удалить запись?"
        onClose={closeModal}
        footer={
          <>
            <Button variant="secondary" onClick={closeModal}>
              Отмена
            </Button>
            <Button
              variant="danger"
              onClick={() => modal.type === "delete" && handleDelete(modal.contact)}
              disabled={isSubmitting}
            >
              {isSubmitting ? "Удаление..." : "Удалить"}
            </Button>
          </>
        }
      >
        {modal.type === "delete" && (
          <p className={styles.deleteText}>
            Запись <strong>«{modal.contact.name}»</strong> будет удалена без возможности
            восстановления.
          </p>
        )}
      </Modal>
    </AppLayout>
  );
}
