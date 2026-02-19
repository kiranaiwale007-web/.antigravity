"use client";
import Link from 'next/link';
import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import { User, Music } from 'lucide-react';

export default function LoginPage() {
    return (
        <div className="container" style={{ minHeight: '80vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Card className="login-card" style={{ maxWidth: '400px', width: '100%', textAlign: 'center' }}>
                <h1 className="text-gradient" style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>Welcome Back</h1>
                <p style={{ color: 'var(--text-secondary)', marginBottom: '2rem' }}>Functionality meets Festivity</p>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    <Link href="/login/customer" style={{ width: '100%' }}>
                        <Button variant="outline" fullWidth size="lg">
                            <User style={{ marginRight: '8px' }} /> Login as Customer
                        </Button>
                    </Link>

                    <Link href="/login/vendor" style={{ width: '100%' }}>
                        <Button variant="primary" fullWidth size="lg">
                            <Music style={{ marginRight: '8px' }} /> Login as Vendor
                        </Button>
                    </Link>

                    <div style={{ marginTop: '1.5rem', fontSize: '0.875rem', color: 'var(--text-muted)' }}>
                        New here? <Link href="/register/vendor" style={{ color: 'var(--primary)' }}>Register as Vendor</Link> or just start browsing!
                    </div>
                    <div style={{ marginTop: '1rem', fontSize: '0.75rem' }}>
                        <Link href="/login/admin" style={{ color: 'var(--text-muted)', textDecoration: 'underline' }}>Admin Access</Link>
                    </div>
                </div>
            </Card>
        </div>
    );
}
