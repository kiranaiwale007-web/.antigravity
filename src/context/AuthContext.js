"use client";
import { createContext, useContext, useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { authService } from '@/services/auth';

const AuthContext = createContext();

const STAGING_MODE = process.env.NEXT_PUBLIC_STAGING_MODE === 'true';

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const router = useRouter();

    useEffect(() => {
        // Check active session
        supabase.auth.getSession().then(({ data: { session } }) => {
            if (session?.user) {
                fetchUserProfile(session.user);
            } else {
                setUser(null);
                setLoading(false);
            }
        });

        const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
            if (session?.user) {
                fetchUserProfile(session.user);
            } else {
                setUser(null);
                setLoading(false);
            }
        });

        return () => subscription.unsubscribe();
    }, []);

    const fetchUserProfile = async (authUser) => {
        console.log("[STAGING DEBUG] Fetching Profile for:", authUser.id);
        // 1. Try to get customer profile
        const { data: customer } = await supabase
            .from('customers')
            .select('*')
            .eq('id', authUser.id)
            .single();

        // 2. Try to get vendor profile
        const { data: vendor } = await supabase
            .from('vendors')
            .select('id, name, type')
            .eq('auth_user_id', authUser.id)
            .single();

        const mergedUser = {
            ...authUser,
            ...(customer || {}),
            role: customer?.role || 'customer',
            vendor_id: vendor?.id || null,
            vendor_name: vendor?.name || null
        };

        console.log("[STAGING DEBUG] Merged User Role:", mergedUser.role);
        setUser(mergedUser);
        setLoading(false);
    };

    const loginWithOtp = async (email) => {
        setLoading(true);
        const { error } = await authService.signInWithOtp(email);
        setLoading(false);
        if (error) throw error;
    };

    const verifyOtp = async (email, token) => {
        setLoading(true);
        const { data, error } = await authService.verifyOtp(email, token);
        if (error) {
            setLoading(false);
            throw error;
        }
        return data;
    };

    const loginAsTestUser = (role) => {
        if (STAGING_MODE) {
            console.error("Test Login is disabled in Staging Mode");
            return;
        }
        console.log(`[STAGING DEBUG] Login as Test ${role}`);
        setUser({
            id: 'test-user-id',
            email: 'test@example.com',
            role: role,
            user_metadata: { full_name: `Test ${role}` },
            type: role
        });
    };

    const logout = async () => {
        await authService.signOut();
        setUser(null);
        router.push('/login');
    };

    return (
        <AuthContext.Provider value={{ user, loginWithOtp, verifyOtp, loginAsTestUser, logout, loading }}>
            {children}
        </AuthContext.Provider>
    );
}

export const useAuth = () => useContext(AuthContext);
