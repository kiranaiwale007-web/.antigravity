import { supabase } from '@/lib/supabase';

export const authService = {
    async signInWithOtp(email) {
        const { data, error } = await supabase.auth.signInWithOtp({
            email,
            options: {
                // set this to your redirect URL
                emailRedirectTo: typeof window !== 'undefined' ? `${window.location.origin}/auth/callback` : undefined,
            },
        });
        return { data, error };
    },

    async verifyOtp(email, token) {
        const { data, error } = await supabase.auth.verifyOtp({
            email,
            token,
            type: 'email',
        });
        return { data, error };
    },

    async signOut() {
        return await supabase.auth.signOut();
    },

    async getCurrentUser() {
        const { data: { user } } = await supabase.auth.getUser();
        return user;
    }
};
