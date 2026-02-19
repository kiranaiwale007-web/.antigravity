"use client";
import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { useRouter } from 'next/navigation';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import Card from '@/components/ui/Card';
import { Mail, Lock, ArrowRight } from 'lucide-react';

export default function AdminLoginPage() {
    const [email, setEmail] = useState('');
    const [otp, setOtp] = useState('');
    const [step, setStep] = useState(1); // 1: Email, 2: OTP
    const { loginWithOtp, verifyOtp, loginAsTestUser, user, loading } = useAuth();
    const { showToast } = useToast();
    const router = useRouter();

    // Redirect if already logged in
    useEffect(() => {
        if (!loading && user) {
            if (user.role === 'admin') {
                router.push('/admin');
            } else {
                showToast("Access Denied: You are not an admin.", "error");
                router.push('/');
            }
        }
    }, [user, loading, router]);

    if (loading) return <div className="container" style={{ padding: '2rem', textAlign: 'center' }}>Verifying Admin Access...</div>;

    const handleSendOtp = async (e) => {
        e.preventDefault();
        try {
            await loginWithOtp(email);
            setStep(2);
            showToast("OTP sent to " + email);
        } catch (err) {
            console.error(err);
            showToast("Error sending OTP: " + err.message, "error");
        }
    };

    const handleVerifyOtp = async (e) => {
        e.preventDefault();
        try {
            await verifyOtp(email, otp);
            showToast("Admin access granted!");
            // AuthContext will update 'user', triggering the useEffect above
        } catch (err) {
            console.error(err);
            showToast("Invalid OTP or Verification Failed", "error");
        }
    };

    return (
        <div className="container" style={{ minHeight: '80vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Card style={{ maxWidth: '400px', width: '100%' }}>
                <h2 className="text-gradient" style={{ marginBottom: '1.5rem', textAlign: 'center' }}>Admin Access</h2>

                {step === 1 ? (
                    <form onSubmit={handleSendOtp}>
                        <Input
                            icon={<Mail size={18} />}
                            placeholder="Admin Email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            type="email"
                        />
                        <Button type="submit" variant="primary" fullWidth disabled={loading}>
                            {loading ? 'Sending...' : 'Send OTP'} <ArrowRight size={18} style={{ marginLeft: 8 }} />
                        </Button>
                    </form>
                ) : (
                    <form onSubmit={handleVerifyOtp}>
                        <div style={{ marginBottom: '1rem', textAlign: 'center', color: '#ccc' }}>
                            Sent to: {email} <span onClick={() => setStep(1)} style={{ textDecoration: 'underline', cursor: 'pointer', color: 'var(--primary)', fontSize: '0.9rem' }}>(Change)</span>
                        </div>
                        <Input
                            icon={<Lock size={18} />}
                            placeholder="Enter 6-digit OTP"
                            value={otp}
                            onChange={(e) => setOtp(e.target.value)}
                            type="text"
                        />
                        <Button type="submit" variant="primary" fullWidth disabled={loading}>
                            {loading ? 'Verifying...' : 'Login'}
                        </Button>
                    </form>
                )}

                <div style={{ marginTop: '1.5rem', borderTop: '1px solid rgba(255,255,255,0.1)', paddingTop: '1.5rem' }}>
                    <Button variant="outline" fullWidth onClick={() => loginAsTestUser('admin')}>
                        Login as Demo Admin
                    </Button>
                </div>
            </Card>
        </div>
    );
}
