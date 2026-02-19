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

export default function CustomerLoginPage() {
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
                showToast("OTP sent!");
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
            showToast("Login Successful!");
            router.push('/');
        } catch (error) {
            showToast("Login Failed: " + error.message, "error");
        }
    };

    const handleTestLogin = () => {
        loginAsTestUser('customer');
        router.push('/');
    };

    return (
        <div className="container" style={{ minHeight: '80vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Card style={{ maxWidth: '400px', width: '100%' }}>
                <h2 className="text-gradient" style={{ marginBottom: '1.5rem', textAlign: 'center' }}>Customer Login</h2>

                {step === 1 ? (
                    <form onSubmit={handleSendOtp}>
                        <Input
                            icon={<Mail size={18} />}
                            placeholder="Email Address"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            type="email"
                        />
                        <Button type="submit" fullWidth disabled={!email || loading}>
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
                        <Button type="submit" fullWidth disabled={loading}>
                            {loading ? 'Verifying...' : 'Login'}
                        </Button>
                        <div style={{ marginTop: '1rem', textAlign: 'center' }}>
                            <Button variant="ghost" size="sm" onClick={() => setStep(1)}>Changed Email?</Button>
                        </div>
                    </form>
                )}

                <div className="divider" style={{ margin: '1.5rem 0', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.8rem' }}>OR</div>

                <Button variant="secondary" fullWidth onClick={handleTestLogin} style={{ marginBottom: '1rem', border: '1px dashed var(--primary)' }}>
                    <UserCheck size={18} style={{ marginRight: 8 }} /> Login as Test User (Demo)
                </Button>

                <div style={{ marginTop: '1rem', textAlign: 'center', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                    <Link href="/login">Back to Role Selection</Link>
                </div>
            </Card>
        </div>
    );
}
