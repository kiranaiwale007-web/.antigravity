"use client";
import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { dbService } from '@/services/db';
import { useRouter } from 'next/navigation';
import Card from '@/components/ui/Card';
import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import { useToast } from '@/context/ToastContext';
import { Calendar, MapPin, Music } from 'lucide-react';

export default function BookingsPage() {
    const { user, loading: authLoading } = useAuth();
    const { showToast } = useToast();
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    const router = useRouter();

    useEffect(() => {
        if (!authLoading) {
            if (!user) {
                router.push('/login/customer');
                return;
            }
            fetchBookings();
        }
    }, [user, authLoading, router]);

    const fetchBookings = async () => {
        setLoading(true);
        try {
            // Ensure we pass the correct ID. For demo user, it's 'test-user-id'.
            const { data, error } = await dbService.getCustomerBookings(user.id);
            if (error) throw error;
            if (data) setBookings(data);
        } catch (err) {
            console.error("Error fetching bookings:", err);
            showToast("Failed to load bookings", "error");
        } finally {
            setLoading(false);
        }
    };

    if (authLoading || loading) return <div className="container" style={{ padding: '2rem', textAlign: 'center' }}>Loading your bookings...</div>;

    return (
        <div className="container" style={{ paddingBottom: '2rem' }}>
            <h1 className="text-gradient" style={{ marginBottom: '1.5rem' }}>My Bookings</h1>

            {bookings.length === 0 ? (
                <Card style={{ textAlign: 'center', padding: '3rem' }}>
                    <h3>No bookings yet</h3>
                    <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>Explore artists and make your first booking!</p>
                    <Button onClick={() => router.push('/')}>Browse Artists</Button>
                </Card>
            ) : (
                <div style={{ display: 'grid', gap: '1rem' }}>
                    {bookings.map(booking => (
                        <Card key={booking.id} style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                <div>
                                    <h3 style={{ fontSize: '1.1rem' }}>{booking.vendors?.name || 'Unknown Vendor'}</h3>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                                        <Music size={14} /> {booking.services?.name || 'Service'}
                                    </div>
                                </div>
                                <Badge variant={booking.status}>{booking.status}</Badge>
                            </div>

                            <div style={{ display: 'flex', gap: '1rem', marginTop: '0.5rem', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                                    <Calendar size={14} /> {booking.date}
                                </div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                                    <MapPin size={14} /> {booking.city || booking.vendors?.city}
                                </div>
                            </div>

                            <div style={{ borderTop: '1px solid rgba(255,255,255,0.1)', marginTop: '0.5rem', paddingTop: '0.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <span style={{ fontSize: '0.9rem' }}>Advance Paid: <b>₹{booking.advance_paid}</b></span>
                                {/* Add actions/details button here if needed */}
                            </div>
                        </Card>
                    ))}
                </div>
            )}
        </div>
    );
}
