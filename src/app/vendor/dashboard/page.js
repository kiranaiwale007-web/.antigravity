"use client";
import { useState, useEffect } from 'react';
import { dbService } from '@/services/db';
import { useAuth } from '@/context/AuthContext';
import Card from '@/components/ui/Card';
import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import MediaUploader from '@/components/vendor/MediaUploader';
import { useToast } from '@/context/ToastContext';
import { Calendar, Check, X, User, Briefcase, Image as ImageIcon, LayoutDashboard, Plus, Trash2 } from 'lucide-react';
import styles from './page.module.css';

export default function VendorDashboard() {
    const { user } = useAuth();
    const { showToast } = useToast();
    const [vendor, setVendor] = useState(null);
    const [bookings, setBookings] = useState([]);
    const [services, setServices] = useState([]);
    const [media, setMedia] = useState([]);
    const [activeTab, setActiveTab] = useState('overview');
    const [loading, setLoading] = useState(true);

    // Form States
    const [profileForm, setProfileForm] = useState({ name: '', city: '', price: '', description: '' });
    const [newService, setNewService] = useState({ name: '', price: '', description: '' });

    useEffect(() => {
        async function initDashboard() {
            if (!user) return;
            setLoading(true);

            try {
                // 1. Get Vendor Profile linked to Auth
                let { data: vendorData } = await dbService.getVendorByAuthId(user.id);

                // If not linked, try to link by email (if exists) or create new (simplified for MVP: link or null)
                if (!vendorData && user.email) {
                    const { data: linked } = await dbService.linkVendorToAuth(user.email, user.id);
                    if (linked) vendorData = linked;
                }

                if (vendorData) {
                    setVendor(vendorData);
                    setProfileForm({
                        name: vendorData.name || '',
                        city: vendorData.city || '',
                        price: vendorData.price || '',
                        description: vendorData.description || ''
                    });

                    // Fetch related data
                    const [bookingsRes, servicesRes, mediaRes] = await Promise.all([
                        dbService.getVendorBookings(vendorData.id),
                        dbService.getServices(vendorData.id),
                        dbService.getVendorMedia(vendorData.id)
                    ]);

                    if (bookingsRes.data) setBookings(bookingsRes.data);
                    if (servicesRes.data) setServices(servicesRes.data);
                    if (mediaRes.data) setMedia(mediaRes.data);
                }
            } catch (err) {
                console.error("Dashboard Init Error:", err);
                showToast("Failed to load dashboard data", "error");
            } finally {
                setLoading(false);
            }
        }
        initDashboard();
    }, [user, showToast]);

    const handleUpdateProfile = async (e) => {
        e.preventDefault();
        try {
            if (!vendor) {
                // Create new
                const { data, error } = await dbService.createVendorProfile({
                    ...profileForm,
                    auth_user_id: user.id,
                    contact_email: user.email,
                    type: 'Band' // Default
                });
                if (error) throw error;
                if (data) {
                    setVendor(data);
                    showToast("Profile Created Successfully!");
                }
            } else {
                // Update
                const { error } = await dbService.updateVendorProfile(vendor.id, profileForm);
                if (error) throw error;
                showToast("Profile Updated!");
            }
        } catch (err) {
            console.error(err);
            showToast("Profile Update Failed: " + (err.message || "Unknown error"), "error");
        }
    };

    const handleAddService = async () => {
        if (!vendor) return showToast("No vendor profile found", "error");
        try {
            const { data, error } = await dbService.addService({ ...newService, vendor_id: vendor.id });
            if (error) throw error;
            if (data) {
                setServices([...services, ...data]);
                setNewService({ name: '', price: '', description: '' });
                showToast("Service Added!");
            }
        } catch (err) {
            console.error(err);
            showToast("Add Service Failed: " + err.message, "error");
        }
    };

    const handleMediaUpload = async (file, type) => {
        if (!vendor) return showToast("No vendor profile found", "error");
        try {
            const { data, error } = await dbService.uploadVendorMedia(file, vendor.id, type);
            if (error) throw error;
            if (data) {
                // Media data is usually an array from select()
                const newMedia = Array.isArray(data) ? data : [data];
                setMedia([...media, ...newMedia]);
                showToast("Upload Successful!");
            }
        } catch (err) {
            console.error(err);
            showToast("Upload Failed: " + err.message, "error");
        }
    };

    if (loading) return <div className="container" style={{ padding: '2rem' }}>Loading dashboard...</div>;

    return (
        <div className="container" style={{ paddingBottom: '2rem' }}>
            <header className={styles.header}>
                <h1 className="text-gradient">Vendor Dashboard</h1>
                {vendor && <p style={{ color: 'var(--text-secondary)' }}>Welcome, {vendor.name}</p>}
            </header>

            {!vendor && (
                <Card style={{ padding: '2rem', textAlign: 'center' }}>
                    <h2>Complete Your Profile</h2>
                    <p>Please fill in your band details to start accepting bookings.</p>
                    <Button onClick={() => setActiveTab('profile')}>Create Profile</Button>
                </Card>
            )}

            {/* Tabs */}
            <div className={styles.tabs}>
                <button className={`${styles.tab} ${activeTab === 'overview' ? styles.active : ''}`} onClick={() => setActiveTab('overview')}><LayoutDashboard size={18} /> Overview</button>
                <button className={`${styles.tab} ${activeTab === 'profile' ? styles.active : ''}`} onClick={() => setActiveTab('profile')}><User size={18} /> Profile</button>
                <button className={`${styles.tab} ${activeTab === 'services' ? styles.active : ''}`} onClick={() => setActiveTab('services')}><Briefcase size={18} /> Services</button>
                <button className={`${styles.tab} ${activeTab === 'media' ? styles.active : ''}`} onClick={() => setActiveTab('media')}><ImageIcon size={18} /> Media</button>
            </div>

            {/* Overview Tab */}
            {activeTab === 'overview' && (
                <>
                    <div className={styles.stats}>
                        <Card className={styles.statCard}>
                            <h3>Total Bookings</h3>
                            <div className={styles.number}>{bookings.length}</div>
                        </Card>
                        <Card className={styles.statCard}>
                            <h3>Confirmed</h3>
                            <div className={styles.number} style={{ color: 'var(--success)' }}>
                                {bookings.filter(b => b.status === 'confirmed').length}
                            </div>
                        </Card>
                        <Card className={styles.statCard}>
                            <h3>Pending</h3>
                            <div className={styles.number} style={{ color: 'var(--secondary)' }}>
                                {bookings.filter(b => b.status === 'pending').length}
                            </div>
                        </Card>
                    </div>
                    <h2 style={{ fontSize: '1.25rem', marginBottom: '1rem', marginTop: '2rem' }}>Booking History</h2>
                    <div className={styles.bookingsList}>
                        {bookings.map(booking => (
                            <Card key={booking.id} className={styles.bookingCard}>
                                <div className={styles.bookingHeader}>
                                    <div>
                                        <div style={{ fontWeight: 600 }}>{booking.customers?.full_name || 'Customer'}</div>
                                        <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                                            {booking.date} • {booking.city}
                                        </div>
                                        {booking.services?.name && <Badge variant="secondary" size="sm" style={{ marginTop: 4 }}>{booking.services.name}</Badge>}
                                    </div>
                                    <Badge variant={booking.status}>{booking.status}</Badge>
                                </div>
                            </Card>
                        ))}
                    </div>
                </>
            )}

            {/* Profile Tab */}
            {activeTab === 'profile' && (
                <Card>
                    <form onSubmit={handleUpdateProfile}>
                        <div style={{ display: 'grid', gap: '1rem' }}>
                            <Input label="Band Name" value={profileForm.name} onChange={e => setProfileForm({ ...profileForm, name: e.target.value })} />
                            <Input label="City" value={profileForm.city} onChange={e => setProfileForm({ ...profileForm, city: e.target.value })} />
                            <Input label="Base Price (₹)" type="number" value={profileForm.price} onChange={e => setProfileForm({ ...profileForm, price: e.target.value })} />
                            <div>
                                <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.9rem', fontWeight: 500 }}>Description</label>
                                <textarea
                                    className={styles.textarea}
                                    rows={4}
                                    value={profileForm.description}
                                    onChange={e => setProfileForm({ ...profileForm, description: e.target.value })}
                                />
                            </div>
                            <Button type="submit" fullWidth>{vendor ? 'Update Profile' : 'Create Profile'}</Button>
                        </div>
                    </form>
                </Card>
            )}

            {/* Services Tab */}
            {activeTab === 'services' && (
                <div>
                    <Card style={{ marginBottom: '1.5rem' }}>
                        <h3>Add New Service</h3>
                        <div className={styles.addServiceForm}>
                            <Input placeholder="Service Name (e.g. Wedding Package)" value={newService.name} onChange={e => setNewService({ ...newService, name: e.target.value })} />
                            <Input placeholder="Price (₹)" type="number" value={newService.price} onChange={e => setNewService({ ...newService, price: e.target.value })} />
                            <Button onClick={handleAddService}><Plus size={18} /> Add</Button>
                        </div>
                    </Card>
                    <div className={styles.grid}>
                        {services.map(service => (
                            <Card key={service.id} className={styles.serviceCard}>
                                <h4>{service.name}</h4>
                                <div className={styles.price}>₹{service.price ? service.price.toLocaleString() : 'N/A'}</div>
                                <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>{service.description}</p>
                                <Button variant="ghost" size="sm" style={{ color: 'var(--error)', marginTop: '0.5rem' }} onClick={() => dbService.deleteService(service.id).then(() => setServices(services.filter(s => s.id !== service.id)))}>
                                    <Trash2 size={16} /> Remove
                                </Button>
                            </Card>
                        ))}
                    </div>
                </div>
            )}

            {/* Media Tab */}
            {activeTab === 'media' && (
                <div>
                    <Card style={{ marginBottom: '1.5rem', display: 'flex', gap: '1rem', alignItems: 'center', flexWrap: 'wrap' }}>
                        <div style={{ flex: 1, minWidth: '200px' }}>
                            <h3>Media Gallery</h3>
                            <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>Upload photos, videos, and audio clips.</p>
                        </div>
                        <MediaUploader type="image" label="Add Photo" onUpload={(f) => handleMediaUpload(f, 'image')} />
                        <MediaUploader type="video" label="Add Video" onUpload={(f) => handleMediaUpload(f, 'video')} />
                        <MediaUploader type="audio" label="Add Audio" onUpload={(f) => handleMediaUpload(f, 'audio')} />
                    </Card>
                    <div className={styles.mediaGrid}>
                        {media.map((item) => (
                            <div key={item.id} className={styles.mediaItem}>
                                {item.file_type === 'image' && <img src={item.file_url} alt="Gallery" />}
                                {item.file_type === 'video' && <video src={item.file_url} controls />}
                                {item.file_type === 'audio' && (
                                    <div className={styles.audioItem}>
                                        <audio src={item.file_url} controls className={styles.audioPlayer} />
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}
