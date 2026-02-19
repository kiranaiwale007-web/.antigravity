"use client";
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import Card from '@/components/ui/Card';
import { User, MapPin, Music, Phone } from 'lucide-react';
import Link from 'next/link';

export default function VendorRegisterPage() {
    const router = useRouter();
    const [formData, setFormData] = useState({
        name: '',
        type: 'Band',
        city: '',
        mobile: ''
    });
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        // Simulate API call
        await new Promise(resolve => setTimeout(resolve, 1500));
        setLoading(false);
        alert("Registration Successful! Please login.");
        router.push('/login/vendor');
    };

    return (
        <div className="container" style={{ minHeight: '80vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2rem 0' }}>
            <Card style={{ maxWidth: '500px', width: '100%' }}>
                <h2 className="text-gradient" style={{ marginBottom: '1.5rem', textAlign: 'center' }}>Join Vajantri</h2>

                <form onSubmit={handleSubmit}>
                    <Input
                        label="Band / DJ Name"
                        icon={<Music size={18} />}
                        placeholder="e.g. Rockstars Band"
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        required
                    />

                    <div style={{ display: 'flex', gap: '1rem' }}>
                        <Input
                            label="Type"
                            placeholder="Band or DJ"
                            value={formData.type}
                            onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                            required
                        />
                        <Input
                            label="City"
                            icon={<MapPin size={18} />}
                            placeholder="e.g. Pune"
                            value={formData.city}
                            onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                            required
                        />
                    </div>

                    <Input
                        label="Mobile Number"
                        icon={<Phone size={18} />}
                        placeholder="For Login & Bookings"
                        value={formData.mobile}
                        onChange={(e) => setFormData({ ...formData, mobile: e.target.value })}
                        type="tel"
                        required
                    />

                    <Button type="submit" variant="primary" fullWidth size="lg" disabled={loading}>
                        {loading ? 'Registering...' : 'Create Vendor Profile'}
                    </Button>
                </form>

                <div style={{ marginTop: '1.5rem', textAlign: 'center', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                    Already registered? <Link href="/login/vendor" style={{ color: 'var(--primary)' }}>Login here</Link>
                </div>
            </Card>
        </div>
    );
}
