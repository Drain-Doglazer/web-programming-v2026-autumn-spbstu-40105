import { Zap } from 'lucide-react';
import { Link } from 'react-router-dom';
import styles from './Logo.module.css';

export function Logo({ light = false }: { light?: boolean }) {
  return (
    <Link
      to="/"
      className={`${styles.logo} ${light ? styles.light : ''}`}
      aria-label="Gadget Hub — на главную"
    >
      <span className={styles.mark} aria-hidden="true">
        <Zap size={20} strokeWidth={2.2} fill="currentColor" />
      </span>
      <span className={styles.text}>Gadget Hub</span>
    </Link>
  );
}
