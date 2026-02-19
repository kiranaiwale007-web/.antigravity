"use client";
import { useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import Card from '@/components/ui/Card';
import { Mail, ArrowRight, UserCheck } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

export default function VendorLoginPage() {
    const [email, setEmail] = useState('');
    const [otp, setOtp] = useState('');
    const [step, setStep] = useState(1);
    const { loginWithOtp, verifyOtp, loginAsTestUser, loading } = useAuth();
    const { showToast } = useToast();
    const router = useRouter();

    const handleSendOtp = async (e) => {
        e.preventDefault();
        if (email.includes('@')) {
            try {
                await loginWithOtp(email);
                showToast("OTP sent to your email!");
            } catch (error) {
                console.error("Login Error:", error);
                showToast("Error sending OTP: " + (error.message || "Unknown error"), "error");
            }
        } else {
            showToast("Please enter a valid email address", "error");
        }
    };

    const handleLogin = async (e) => {
        e.preventDefault();
        try {
            await verifyOtp(email, otp);
            showToast("Welcome to your dashboard!");
            router.push('/vendor/dashboard');
        } catch (error) {
            showToast("Login Failed: " + error.message, "error");
        }
    };

    const handleTestLogin = () => {
        loginAsTestUser('vendor');
        router.push('/vendor/dashboard');
    };

    return (
        <div className="container" style={{ minHeight: '80vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Card style={{ maxWidth: '400px', width: '100%', border: '1px solid var(--primary)' }}>
                <h2 className="text-gradient" style={{ marginBottom: '0.5rem', textAlign: 'center' }}>Vendor Portal</h2>
                <p style={{ textAlign: 'center', color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>Manage your band profile & bookings</p>

                {step === 1 ? (
                    <form onSubmit={handleSendOtp}>
                        <Input
                            icon={<Mail size={18} />}
                            placeholder="Email Address"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            type="email"
                        />
                        <Button type="submit" variant="primary" fullWidth disabled={!email || loading}>
                            {loading ? 'Sending...' : <>Send OTP <ArrowRight size={18} style={{ marginLeft: 8 }} /></>}
                        </Button>
                    </form>
                ) : (
                    <form onSubmit={handleLogin}>
                        <p style={{ marginBottom: '1rem', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                            OTP sent to {email}
                        </p>
                        <Input
                            placeholder="Enter 6-digit OTP"
                            value={otp}
                            onChange={(e) => setOtp(e.target.value)}
                            type="text"
                        />
                        <Button type="submit" variant="primary" fullWidth disabled={loading}>
                            {loading ? 'Verifying...' : 'Login to Dashboard'}
                        </Button>
                        <div style={{ marginTop: '1rem', textAlign: 'center' }}>
                            <Button variant="ghost" size="sm" onClick={() => setStep(1)}>Changed Email?</Button>
                        </div>
                    </form>
                )}

                <div className="divider" style={{ margin: '1.5rem 0', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.8rem' }}>OR</div>

                <Button variant="secondary" fullWidth onClick={handleTestLogin} style={{ marginBottom: '1rem', border: '1px dashed var(--primary)' }}>
                    <UserCheck size={18} style={{ marginRight: 8 }} /> Login as Test Vendor (Demo)
                </Button>

                <div style={{ marginTop: '2rem', textAlign: 'center', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                    Don't have an account? <Link href="/register/vendor" style={{ color: 'var(--primary)' }}>Register your Band</Link>
                </div>
            </Card>
        </div>
    );
}
