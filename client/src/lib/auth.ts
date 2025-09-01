import { auth } from './supabase';

export interface AuthUser {
  id: string;
  email: string;
  fullName?: string;
  university?: string;
  isPremium?: boolean;
}

export const authService = {
  async getCurrentUser(): Promise<AuthUser | null> {
    return await auth.getUser();
  },

  async signUp(data: {
    email: string;
    password: string;
    fullName: string;
    username: string;
    university: string;
  }): Promise<{ user: AuthUser | null; error: string | null }> {
    try {
      const result = await auth.signUp(data.email, data.password, {
        fullName: data.fullName,
        username: data.username,
        university: data.university,
      });
      
      if (result.error) {
        return { user: null, error: result.error };
      }

      return { user: result.user, error: null };
    } catch (error) {
      return { user: null, error: 'Failed to create account' };
    }
  },

  async signIn(email: string, password: string): Promise<{ user: AuthUser | null; error: string | null }> {
    try {
      const result = await auth.signIn(email, password);
      
      if (result.error) {
        return { user: null, error: result.error };
      }

      return { user: result.user, error: null };
    } catch (error) {
      return { user: null, error: 'Failed to sign in' };
    }
  },

  async signOut(): Promise<void> {
    await auth.signOut();
  },
};
