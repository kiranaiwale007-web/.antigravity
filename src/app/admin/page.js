"use client";
import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import { dbService } from '@/services/db';
import MediaUploader from '@/components/vendor/MediaUploader';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import { useToast } from '@/context/ToastContext';
import Badge from '@/components/ui/Badge';

export default function AdminDashboard() {
    const [vendors, setVendors] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedVendor, setSelectedVendor] = useState(null);
    const { user, loading: authLoading } = useAuth(); // Get user from context
    const { showToast } = useToast();
    const router = useRouter();

    useEffect(() => {
        if (!authLoading) {
            if (!user || user.role !== 'admin') {
                router.push('/login/admin');
                return;
            }
            loadVendors();
        }
    }, [user, authLoading, router]);

    const loadVendors = async () => {
        setLoading(true);
        try {
            const { data, error } = await dbService.getVendors();
            if (error) throw error;

            let allVendors = data || [];
            // If Demo Admin, append a test vendor to verify mock upload
            if (user?.id === 'test-user-id') {
                allVendors = [
                    ...allVendors,
                    { id: 'test-vendor-1', name: 'Test Vendor (Demo)', city: 'Virtual City', description: 'Mock vendor for testing uploads', auth_user_id: 'test-user-id' }
                ];
            }
            setVendors(allVendors);
        } catch (err) {
            console.error("Admin Load Error:", err);
            showToast("Error loading vendors: " + err.message, "error");
        } finally {
            setLoading(false);
        }
    };

    const handleAdminUpload = async (file, type) => {
        if (!selectedVendor) return;

        try {
            // Explicitly passing selectedVendor.id ensures correct association
            const { data, error } = await dbService.uploadVendorMedia(file, selectedVendor.id, type);
            if (error) throw error;
            showToast(`Uploaded ${type} for ${selectedVendor.name} successfully!`);
        } catch (err) {
            console.error(err);
            showToast("Upload failed: " + err.message, "error");
        }
    };

    if (loading) return <div className="container" style={{ padding: '2rem' }}>Loading admin panel...</div>;

    return (
        <div className="container" style={{ paddingBottom: '2rem' }}>
            <header style={{ marginBottom: '2rem' }}>
                <h1 className="text-gradient">Admin Dashboard</h1>
                <p style={{ color: 'var(--text-secondary)' }}>Manage Vendors and Media</p>
            </header>

            <div style={{ display: 'grid', gridTemplateColumns: '300px 1fr', gap: '2rem' }}>
                {/* Vendor List */}
                <Card>
                    <h3 style={{ marginBottom: '1rem' }}>All Vendors</h3>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                        {vendors.map(v => (
                            <div
                                key={v.id}
                                onClick={() => setSelectedVendor(v)}
                                style={{
                                    padding: '0.75rem',
                                    borderRadius: '8px',
                                    cursor: 'pointer',
                                    background: selectedVendor?.id === v.id ? 'var(--primary)' : 'rgba(255,255,255,0.05)',
                                    color: selectedVendor?.id === v.id ? '#fff' : 'inherit'
                                }}
                            >
                                <div style={{ fontWeight: 600 }}>{v.name}</div>
                                <div style={{ fontSize: '0.85rem', opacity: 0.8 }}>{v.city}</div>
                            </div>
                        ))}
                        {vendors.length === 0 && <p>No vendors found.</p>}
                    </div>
                </Card>

                {/* detailed View & Upload */}
                <div>
                    {selectedVendor ? (
                        <Card>
                            <div style={{ borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '1rem', marginBottom: '1rem' }}>
                                <h2>{selectedVendor.name}</h2>
                                <p style={{ color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>{selectedVendor.description || 'No description'}</p>
                                <div style={{ display: 'flex', gap: '0.5rem' }}>
                                    <Badge variant="secondary">ID: {selectedVendor.id}</Badge>
                                    <Badge variant="secondary">{selectedVendor.city}</Badge>
                                    <Badge variant="secondary">Auth: {selectedVendor.auth_user_id ? 'Linked' : 'Manual'}</Badge>
                                </div>
                            </div>

                            <h3>Upload Media for Vendor</h3>
                            <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>
                                Select media to upload specifically for this vendor ID ({selectedVendor.id}).
                            </p>

                            <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
                                <MediaUploader
                                    type="image"
                                    label="Upload Image"
                                    onUpload={(f) => handleAdminUpload(f, 'image')}
                                />
                                <MediaUploader
                                    type="video"
                                    label="Upload Video"
                                    onUpload={(f) => handleAdminUpload(f, 'video')}
                                />
                                <MediaUploader
                                    type="audio"
                                    label="Upload Audio"
                                    onUpload={(f) => handleAdminUpload(f, 'audio')}
                                />
                            </div>
                        </Card>
                    ) : (
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '300px', border: '2px dashed rgba(255,255,255,0.1)', borderRadius: '12px', color: 'var(--text-secondary)' }}>
                            Select a vendor to manage media
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
