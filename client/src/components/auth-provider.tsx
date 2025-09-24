/**
 * DEPRECATED: This auth provider has been replaced with Supabase-only authentication.
 * Use @/contexts/AuthContext instead.
 * 
 * This stub exists to prevent import errors during migration.
 */

// Dynamic import to prevent early Supabase initialization

// Legacy interface compatibility stub  
export function useAuth() {
  console.warn(
    "auth-provider.tsx is deprecated. Please update imports to use @/contexts/DualAuthContext"
  );
  
  // Return null object to maintain compatibility during migration
  const supabaseAuth = { user: null, isLoading: false, signIn: async () => ({ error: 'Deprecated' }), signUp: async () => ({ error: 'Deprecated' }), signOut: async () => {} };
  
  // Return a compatibility layer that matches the old interface
  return {
    user: supabaseAuth.user ? { 
      id: supabaseAuth.user.id, 
      username: supabaseAuth.user.email || 'user' 
    } : null,
    login: async (username: string, password: string) => {
      const result = await supabaseAuth.signIn(username, password);
      return !result.error;
    },
    register: async (username: string, password: string) => {
      const result = await supabaseAuth.signUp(username, password);
      return !result.error;
    },
    logout: supabaseAuth.signOut,
    isLoading: supabaseAuth.isLoading
  };
}

// Stub provider that redirects to the new context
export function AuthProvider({ children }: { children: React.ReactNode }) {
  console.warn(
    "AuthProvider from auth-provider.tsx is deprecated. Please use AuthProvider from @/contexts/AuthContext"
  );
  
  return <>{children}</>;
}