"use client";
import Navbar from './Navbar';
import BottomNav from './BottomNav';
import { usePathname } from 'next/navigation';

export default function AppShell({ children }) {
    const pathname = usePathname();
    // Hide Top Navbar on mobile if using BottomNav? 
    // For now, let's keep Top Navbar as "Header" and BottomNav as "Menu"
    // But on mobile main views, maybe hide top navbar if it's redundant.

    // Let's just render both logic driven by their own internal checks, or control here.
    // Navbar displays "Login/Register" if not logged in.
    // BottomNav displays only if logged in.

    return (
        <>
            <Navbar />
            <div style={{ paddingBottom: '80px' }}>
                {children}
            </div>
            <BottomNav />
        </>
    );
}
