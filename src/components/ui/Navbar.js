"use client";
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import Button from './Button';
import styles from './Navbar.module.css';

export default function Navbar() {
    const { user, logout } = useAuth();

    // Simple top bar for desktop/admin
    return (
        <header className={styles.header}>
            <div className={`container ${styles.container}`}>
                <Link href="/" className={styles.logo}>
                    Vajantri
                </Link>

                <div className={styles.actions}>
                    {user ? (
                        <div className={styles.userMenu}>
                            <Link href="/bookings" style={{ marginRight: '1rem', fontSize: '0.9rem' }}>My Bookings</Link>
                            <span className={styles.userName}>{user.name || user.email}</span>
                            <Button variant="ghost" size="sm" onClick={logout}>Logout</Button>
                        </div>
                    ) : (
                        <div className={styles.authParams}>
                            <Link href="/login/customer"><Button variant="ghost" size="sm">Login</Button></Link>
                            <Link href="/register"><Button variant="primary" size="sm">Register</Button></Link>
                        </div>
                    )}
                </div>
            </div>
        </header>
    );
}
