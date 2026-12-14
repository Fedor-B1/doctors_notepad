import { type ReactNode } from "react";
import styles from "./index.module.css";

interface AppLayoutProps {
  children: ReactNode;
  actions?: ReactNode;
}

export function AppLayout({ children, actions }: AppLayoutProps) {
  return (
    <div className={styles.app}>
      <main className={styles.main}>
        <div className={styles.container}>
          {actions && <div style={{ marginBottom: "16px", display: "flex", justifyContent: "flex-end" }}>{actions}</div>}
          
          {children}
        </div>
      </main>
    </div>
  );
}
