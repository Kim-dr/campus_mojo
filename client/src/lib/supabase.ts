// Placeholder for Supabase client - using local storage for demo
export class AuthClient {
  private currentUser: any = null;

  async signUp(email: string, password: string, metadata?: any) {
    // In production, this would call Supabase Auth
    const user = { 
      id: Math.random().toString(36), 
      email, 
      ...metadata 
    };
    this.currentUser = user;
    localStorage.setItem('campus_mojo_user', JSON.stringify(user));
    return { user, error: null };
  }

  async signIn(email: string, password: string) {
    // In production, this would call Supabase Auth
    const user = { 
      id: Math.random().toString(36), 
      email 
    };
    this.currentUser = user;
    localStorage.setItem('campus_mojo_user', JSON.stringify(user));
    return { user, error: null };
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
      this.currentUser = JSON.parse(stored);
      return this.currentUser;
    }
    
    return null;
  }
}

export const auth = new AuthClient();
