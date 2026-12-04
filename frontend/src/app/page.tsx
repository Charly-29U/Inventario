import styles from "./page.module.css";

const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8080";

export default function Home() {
  return (
    <main className={styles.page}>
      <section className={styles.card}>
        <p className={styles.eyebrow}>Esqueleto técnico</p>
        <h1>Inventario</h1>
        <p>El frontend Next.js está funcionando.</p>
        <p className={styles.backend}>
          API configurada: <code>{apiUrl}</code>
        </p>
        <a href={`${apiUrl}/api/health`} target="_blank" rel="noreferrer">
          Comprobar backend
        </a>
      </section>
    </main>
  );
}
