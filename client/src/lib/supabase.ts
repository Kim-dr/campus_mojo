// Placeholder for Supabase client - using local storage for demo
export class AuthClient {
  private currentUser: any = null;

  async signUp(email: string, password: string, metadata?: any) {
    try {
      // Call the backend to create user
      const response = await fetch('/api/auth/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, ...metadata })
      });

      if (!response.ok) {
        const error = await response.json();
        return { user: null, error: error.message || 'Signup failed' };
      }

      const { user } = await response.json();
      this.currentUser = user;
      localStorage.setItem('campus_mojo_user', JSON.stringify(user));
      return { user, error: null };
    } catch (error) {
      return { user: null, error: 'Network error. Please try again.' };
    }
  }

  async signIn(email: string, password: string) {
    try {
      // Call the backend to authenticate and get user data
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });

      if (!response.ok) {
        const error = await response.json();
        return { user: null, error: error.message || 'Login failed' };
      }

      const { user } = await response.json();
      this.currentUser = user;
      localStorage.setItem('campus_mojo_user', JSON.stringify(user));
      return { user, error: null };
    } catch (error) {
      return { user: null, error: 'Network error. Please try again.' };
    }
  }

  async signOut() {
    this.currentUser = null;
    localStorage.removeItem('campus_mojo_user');
    return { error: null };
  }

  async getUser() {
    if (this.currentUser) return this.currentUser;
    
    const stored = localStorage.getItem('campus_mojo_user');
    if (stored) {
      try {
        const user = JSON.parse(stored);
        // Verify user still exists on backend and get fresh data
        const response = await fetch(`/api/users/${user.id}`);
        if (response.ok) {
          const userData = await response.json();
          this.currentUser = {
            id: userData.id,
            email: userData.email,
            fullName: userData.fullName,
            university: userData.university,
            isPremium: userData.isPremium
          };
          // Update localStorage with fresh data
          localStorage.setItem('campus_mojo_user', JSON.stringify(this.currentUser));
          return this.currentUser;
        } else {
          // User doesn't exist anymore, clear localStorage
          localStorage.removeItem('campus_mojo_user');
          return null;
        }
      } catch (error) {
        // Invalid stored data, clear it
        localStorage.removeItem('campus_mojo_user');
        return null;
      }
    }
    
    return null;
  }
}

export const auth = new AuthClient();
