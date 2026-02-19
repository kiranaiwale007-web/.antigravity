"use client";
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, Search, Calendar, User, LayoutDashboard } from 'lucide-react';
import styles from './BottomNav.module.css';
import { useAuth } from '@/context/AuthContext';

export default function BottomNav() {
    const pathname = usePathname();
    const { user } = useAuth();

    if (!user) return null; // Don't show if not logged in (or show public nav?)

    // Define tabs based on role
    let tabs = [];

    if (user.role === 'customer') {
        tabs = [
            { name: 'Home', href: '/', icon: Home },
            { name: 'Bookings', href: '/bookings', icon: Calendar },
            // { name: 'Profile', href: '/profile', icon: User }, // Profile page implementation pending? User said "no data on profile"
        ];
    } else if (user.role === 'vendor') {
        tabs = [
            { name: 'Home', href: '/vendor/dashboard', icon: LayoutDashboard },
            { name: 'Calendar', href: '/vendor/calendar', icon: Calendar },
            { name: 'Profile', href: '/vendor/profile', icon: User },
        ];
    } else {
        // Admin or other roles might use sidebar, but if on mobile...
        return null;
    }

    // Hide on auth pages or admin pages
    if (pathname.startsWith('/login') || pathname.startsWith('/register') || pathname.startsWith('/admin')) {
        return null;
    }

    return (
        <nav className={styles.nav}>
            {tabs.map((tab) => {
                const Icon = tab.icon;
                const isActive = pathname === tab.href;
                return (
                    <Link key={tab.href} href={tab.href} className={`${styles.item} ${isActive ? styles.active : ''}`}>
                        <Icon size={24} />
                        <span className={styles.label}>{tab.name}</span>
                    </Link>
                );
            })}
        </nav>
    );
}
