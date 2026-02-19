import { supabase } from '@/lib/supabase';

const STAGING_MODE = process.env.NEXT_PUBLIC_STAGING_MODE === 'true';

export const dbService = {
    // Vendors
    async getVendors(filters = {}) {
        let query = supabase.from('vendors').select('*, services(*), vendor_media(*)');
        if (filters.search) query = query.ilike('name', `%${filters.search}%`);
        if (filters.city) query = query.eq('city', filters.city);
        const { data, error } = await query;

        // Return mock data if DB is empty (for demo purposes) - DISABLED in STAGING
        if (!STAGING_MODE && !error && (!data || data.length === 0)) {
            const mockVendors = [
                {
                    id: 'test-vendor-1',
                    name: 'Test Band (Demo)',
                    city: 'Mumbai',
                    price: 15000,
                    type: 'Band',
                    description: 'A demo band for testing',
                    image: 'https://placehold.co/600x400?text=Band',
                    services: [{ id: 101, name: 'Wedding Package', price: 15000 }],
                    vendor_media: [{ id: 1, file_url: 'https://placehold.co/400', file_type: 'image' }]
                },
                {
                    id: 'test-vendor-2',
                    name: 'DJ Spark (Demo)',
                    city: 'Pune',
                    price: 8000,
                    type: 'DJ',
                    description: 'High energy DJ',
                    image: 'https://placehold.co/600x400?text=DJ',
                    services: [{ id: 102, name: 'Standard DJ Night', price: 8000 }],
                    vendor_media: [{ id: 2, file_url: 'https://placehold.co/400', file_type: 'image' }]
                }
            ];
            // Filter mocks
            let filtered = mockVendors;
            if (filters.search) filtered = filtered.filter(v => v.name.toLowerCase().includes(filters.search.toLowerCase()));
            if (filters.city) filtered = filtered.filter(v => v.city === filters.city);
            return { data: filtered, error: null };
        }

        return { data, error };
    },

    async getVendorById(id) {
        const { data, error } = await supabase
            .from('vendors')
            .select('*, services(*), reviews(*)')
            .eq('id', id)
            .single();
        return { data, error };
    },

    async getVendorByAuthId(authId) {
        if (!STAGING_MODE && authId === 'test-user-id') {
            return { data: { id: 'test-vendor-1', name: 'Test Band', city: 'Mumbai', price: 15000, description: 'A test band', auth_user_id: 'test-user-id' }, error: null };
        }
        const { data, error } = await supabase
            .from('vendors')
            .select('*')
            .eq('auth_user_id', authId)
            .single();
        return { data, error };
    },

    async linkVendorToAuth(email, authId) {
        // Find vendor by email to link
        const { data: existing } = await supabase.from('vendors').select('id').eq('contact_email', email).single();
        if (existing) {
            const { data, error } = await supabase.from('vendors').update({ auth_user_id: authId }).eq('id', existing.id).select().single();
            return { data, error };
        }
        // If no vendor found, we might return null so UI can prompt to create
        return { data: null, error: null };
    },

    async createVendorProfile(profileData) {
        if (!STAGING_MODE && profileData.auth_user_id === 'test-user-id') {
            return { data: { ...profileData, id: 'test-vendor-1' }, error: null };
        }
        // Use upsert to prevent duplicates based on auth_user_id
        const { data, error } = await supabase
            .from('vendors')
            .upsert(profileData, { onConflict: 'auth_user_id' })
            .select()
            .single();
        return { data, error };
    },

    async updateVendorProfile(id, updates) {
        if (!STAGING_MODE && id === 'test-vendor-1') {
            console.log("Mock Profile Update:", updates);
            return { data: [updates], error: null };
        }
        const { data, error } = await supabase.from('vendors').update(updates).eq('id', id).select();
        return { data, error };
    },

    // Services
    async getServices(vendorId) {
        if (!STAGING_MODE && vendorId === 'test-vendor-1') {
            return { data: [{ id: 101, name: 'Test Service', price: 5000, description: 'Mock service' }], error: null };
        }
        const { data, error } = await supabase.from('services').select('*').eq('vendor_id', vendorId);
        return { data, error };
    },

    async addService(serviceData) {
        if (!serviceData.vendor_id || !serviceData.name || !serviceData.price) {
            return { error: { message: "Vendor ID, Name, and Price are required for a service." } };
        }
        if (!STAGING_MODE && serviceData.vendor_id === 'test-vendor-1') {
            return { data: [{ ...serviceData, id: Math.floor(Math.random() * 1000) }], error: null };
        }
        const { data, error } = await supabase.from('services').insert([serviceData]).select();
        return { data, error };
    },

    async deleteService(id) {
        // ... previous mock logic
        if (typeof id === 'number') return { error: null }; // Mock IDs are numbers

        const { error } = await supabase.from('services').delete().eq('id', id);
        return { error };
    },

    // Media
    async uploadVendorMedia(file, vendorId, type) {
        if (!vendorId || !file || !type) {
            return { error: { message: "Vendor ID, File, and Media Type are required." } };
        }
        if (!STAGING_MODE && vendorId === 'test-vendor-1') {
            let mockUrl = 'https://placehold.co/400';
            if (type === 'video') mockUrl = 'https://www.w3schools.com/html/mov_bbb.mp4'; // Sample video
            if (type === 'audio') mockUrl = 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3'; // Sample audio

            return { data: [{ id: Math.random(), file_url: mockUrl, file_type: type }], error: null };
        }

        const sanitizedFileName = file.name.replace(/[^a-zA-Z0-9.-]/g, '_');
        const fileName = `${vendorId}/${type}/${Date.now()}_${sanitizedFileName}`;
        const { data, error } = await supabase.storage.from('vendor-media').upload(fileName, file);
        if (error) return { error };

        const publicUrl = supabase.storage.from('vendor-media').getPublicUrl(fileName).data.publicUrl;

        // Save to vendor_media table
        const { data: mediaRecord, error: dbError } = await supabase.from('vendor_media').insert([{
            vendor_id: vendorId,
            file_url: publicUrl,
            file_type: type
        }]).select();

        return { data: mediaRecord, error: dbError };
    },

    async getVendorMedia(vendorId) {
        if (!STAGING_MODE && vendorId === 'test-vendor-1') {
            return { data: [{ id: 1, file_url: 'https://placehold.co/400', file_type: 'image' }], error: null };
        }
        const { data, error } = await supabase.from('vendor_media').select('*').eq('vendor_id', vendorId);
        return { data, error };
    },

    // Bookings
    async createBooking(bookingData) {
        if (!bookingData.vendor_id || !bookingData.customer_id) {
            return { error: { message: "Vendor ID and Customer ID are required for booking." } };
        }
        if (!STAGING_MODE && bookingData.customer_id === 'test-user-id') {
            console.log("Mock Booking Created:", bookingData);
            return { data: [bookingData], error: null };
        }
        const { data, error } = await supabase.from('bookings').insert([bookingData]).select();
        return { data, error };
    },

    async getVendorBookings(vendorId) {
        if (!vendorId) return { error: { message: "Vendor ID is required." } };
        if (!STAGING_MODE && (vendorId === 'test-vendor-1' || vendorId === 'test-user-id')) {
            // Allow test logic to work if we pass auth_id or vendor_id
            return {
                data: [
                    { id: 1, customer_id: 'test-cust', date: '2025-10-15', city: 'Mumbai', status: 'pending', advance_paid: 5000, customers: { full_name: 'Demo Customer', mobile: '9999999999' } }
                ],
                error: null
            };
        }
        const { data, error } = await supabase
            .from('bookings')
            .select('*, customers(full_name, mobile), services(name)') // Fetch service name if linked
            .eq('vendor_id', vendorId)
            .order('date', { ascending: true });
        return { data, error };
    },

    async getCustomerBookings(customerId) {
        if (!customerId) return { error: { message: "Customer ID is required." } };
        if (!STAGING_MODE && customerId === 'test-user-id') {
            return {
                data: [
                    {
                        id: 101,
                        vendor_id: 'test-vendor-1',
                        date: '2025-11-20',
                        city: 'Mumbai',
                        status: 'confirmed',
                        advance_paid: 5000,
                        vendors: { name: 'Test Band (Demo)', type: 'Band', city: 'Mumbai' },
                        services: { name: 'Premium Wedding Package' }
                    },
                    {
                        id: 102,
                        vendor_id: 'test-vendor-1',
                        date: '2025-12-05',
                        city: 'Pune',
                        status: 'pending',
                        advance_paid: 2000,
                        vendors: { name: 'DJ Snake (Demo)', type: 'DJ', city: 'Pune' },
                        services: { name: 'Standard DJ Night' }
                    }
                ],
                error: null
            };
        }
        const { data, error } = await supabase
            .from('bookings')
            .select('*, vendors(name, type, city, contact_email), services(name)')
            .eq('customer_id', customerId)
            .order('date', { ascending: true });
        return { data, error };
    },

    async updateBookingStatus(bookingId, status) {
        if (typeof bookingId === 'number') return { data: { status }, error: null };
        const { data, error } = await supabase
            .from('bookings')
            .update({ status })
            .eq('id', bookingId)
            .select();
        return { data, error };
    },

    // Storage Helper
    getPublicUrl(path) {
        return supabase.storage.from('vendor-media').getPublicUrl(path).data.publicUrl;
    }
};
