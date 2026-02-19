"use client";
import { useState, useEffect, use } from 'react';
import { useRouter } from 'next/navigation';
import { dbService } from '@/services/db';
import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import Badge from '@/components/ui/Badge';
import { MapPin, Star, CheckCircle, ArrowLeft } from 'lucide-react';
import { useToast } from '@/context/ToastContext';
import { useAuth } from '@/context/AuthContext';
import styles from './page.module.css';

export default function VendorDetailsPage({ params }) {
    const { id } = use(params);
    const router = useRouter();
    const { user } = useAuth();
    const { showToast } = useToast();
    const [selectedService, setSelectedService] = useState(null);
    const [selectedDate, setSelectedDate] = useState('');
    const [bookingStatus, setBookingStatus] = useState('idle');
    const [vendor, setVendor] = useState(null);

    useEffect(() => {
        async function loadVendor() {
            if (!id) return;
            try {
                // dbService.getVendorById already fetches services and media via relational selection
                const { data } = await dbService.getVendorById(id);
                if (data) {
                    setVendor(data);
                    // Default to first service or base price
                    if (data.services && data.services.length > 0) {
                        setSelectedService(data.services[0]);
                    }
                }
            } catch (err) {
                console.error("Load Vendor Error:", err);
                showToast("Failed to load vendor details", "error");
            }
        }
        loadVendor();
    }, [id, showToast]);

    if (!vendor) return <div className="container" style={{ padding: '2rem' }}>Loading vendor details...</div>;

    const price = selectedService ? selectedService.price : (vendor.price || 0);
    const advanceAmount = Math.round(price * 0.35);

    const handleBook = async () => {
        if (!user) {
            router.push('/login/customer');
            return;
        }
        if (!selectedDate) {
            showToast("Please select a date", "error");
            return;
        }

        setBookingStatus('processing');

        setTimeout(async () => {
            const confirmed = confirm(`Pay Advance: ₹${advanceAmount} via Razorpay?`);
            if (confirmed) {
                const { error } = await dbService.createBooking({
                    vendor_id: vendor.id,
                    customer_id: user.id,
                    service_id: selectedService?.id, // Link the selected service
                    date: selectedDate,
                    amount: price,
                    advance_paid: advanceAmount,
                    status: 'pending',
                    city: vendor.city
                });

                if (error) {
                    showToast("Booking Failed: " + error.message, "error");
                    setBookingStatus('idle');
                } else {
                    setBookingStatus('confirmed');
                    showToast("Booking Confirmed! Notification sent to vendor.");
                }
            } else {
                setBookingStatus('idle');
            }
        }, 1000);
    };

    return (
        <main className={styles.main}>
            <div className={styles.heroImage}>
                <img src={vendor.image || 'https://placehold.co/800x600?text=No+Image'} alt={vendor.name} />
                <div className={styles.overlay}></div>
                <Button variant="secondary" size="sm" className={styles.backBtn} onClick={() => router.back()}>
                    <ArrowLeft size={16} style={{ marginRight: 4 }} /> Back
                </Button>
            </div>

            <div className="container" style={{ position: 'relative', marginTop: '-60px', paddingBottom: '2rem' }}>
                <Card className={styles.infoCard}>
                    <div className={styles.header}>
                        <div>
                            <h1 style={{ fontSize: '1.75rem', marginBottom: '4px' }}>{vendor.name}</h1>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-secondary)' }}>
                                <MapPin size={16} /> {vendor.city}
                                <Badge variant="primary">{vendor.type}</Badge>
                            </div>
                        </div>
                        <div style={{ textAlign: 'right' }}>
                            <div className={styles.price}>₹{price > 0 ? price.toLocaleString() : 'On Request'}</div>
                            <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>{selectedService ? selectedService.name : 'base price'}</div>
                        </div>
                    </div>

                    <div className={styles.description}>
                        <h3>About</h3>
                        <p>{vendor.description || 'No description available.'}</p>
                    </div>

                    {/* Services Gallery */}
                    {vendor.services && vendor.services.length > 0 && (
                        <div className={styles.section}>
                            <h3>Our Services</h3>
                            <div className={styles.servicesGrid}>
                                {vendor.services.map(s => (
                                    <div
                                        key={s.id}
                                        className={`${styles.serviceItem} ${selectedService?.id === s.id ? styles.selected : ''}`}
                                        onClick={() => setSelectedService(s)}
                                    >
                                        <div style={{ fontWeight: 600 }}>{s.name}</div>
                                        <div style={{ color: 'var(--primary)', fontWeight: 700 }}>₹{s.price.toLocaleString()}</div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Media Gallery */}
                    {vendor.vendor_media && vendor.vendor_media.length > 0 && (
                        <div className={styles.section}>
                            <h3>Media Gallery</h3>
                            <div className={styles.mediaGrid}>
                                {vendor.vendor_media.map(m => (
                                    <div key={m.id} className={styles.mediaItem}>
                                        {m.file_type === 'image' && <img src={m.file_url} alt="Gallery" />}
                                        {m.file_type === 'video' && <video src={m.file_url} controls />}
                                        {m.file_type === 'audio' && <audio src={m.file_url} controls />}
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    <div className={styles.rating}>
                        <Star fill="#ffca28" stroke="#ffca28" size={20} />
                        <span style={{ fontSize: '1.1rem', fontWeight: 600 }}>{vendor.rating || 'New'}</span>
                        <span style={{ color: 'var(--text-muted)' }}>(Reviews)</span>
                    </div>

                    <hr style={{ borderColor: 'rgba(255,255,255,0.1)', margin: '1.5rem 0' }} />

                    <div className={styles.booking}>
                        <h3>Check Availability</h3>
                        <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem', flexDirection: 'column' }}>
                            <input
                                type="date"
                                className={styles.dateInput}
                                value={selectedDate}
                                onChange={(e) => setSelectedDate(e.target.value)}
                            />

                            {bookingStatus === 'confirmed' ? (
                                <div className={styles.successMessage}>
                                    <CheckCircle size={24} />
                                    <div>
                                        <strong>Booking Confirmed!</strong>
                                        <p style={{ fontSize: '0.9rem' }}>Vendor has been notified.</p>
                                    </div>
                                </div>
                            ) : (
                                <div className={styles.paymentBox}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem', fontSize: '1.1rem' }}>
                                        <span><b>₹{price.toLocaleString()}</b></span>
                                        <span style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                                            {selectedService ? selectedService.name : 'Total'}
                                        </span>
                                    </div>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem', color: 'var(--secondary)', fontWeight: 600 }}>
                                        <span>Advance (35%):</span>
                                        <span>₹{advanceAmount.toLocaleString()}</span>
                                    </div>
                                    <Button
                                        variant="primary"
                                        fullWidth
                                        size="lg"
                                        onClick={handleBook}
                                        disabled={bookingStatus === 'processing' || price === 0}
                                    >
                                        {bookingStatus === 'processing' ? 'Processing...' : `Pay ₹${advanceAmount.toLocaleString()} & Book`}
                                    </Button>
                                </div>
                            )}
                        </div>
                    </div>
                </Card>
            </div>
        </main>
    );
}
