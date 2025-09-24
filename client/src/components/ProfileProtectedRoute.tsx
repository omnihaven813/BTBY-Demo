import { useEffect } from 'react';
import { useLocation } from 'wouter';
import { useDualAuth } from '@/contexts/DualAuthContext';
import { Loader2 } from 'lucide-react';

interface ProfileProtectedRouteProps {
  children: React.ReactNode;
  requireAuth?: boolean;
  requireProfileComplete?: boolean;
}

export function ProfileProtectedRoute({
  children,
  requireAuth = true,
  requireProfileComplete = true,
}: ProfileProtectedRouteProps) {
  const { 
    isAuthenticated, 
    isLoading, 
    isProfileComplete, 
    profileLoading,
    user 
  } = useDualAuth();
  const [, setLocation] = useLocation();

  useEffect(() => {
    // Don't redirect while still loading
    if (isLoading || profileLoading) {
      return;
    }

    // If authentication is required but user is not authenticated
    if (requireAuth && !isAuthenticated) {
      console.log('Redirecting to auth - user not authenticated');
      setLocation('/auth');
      return;
    }

    // If profile completion is required but profile is not complete
    if (requireProfileComplete && isAuthenticated && !isProfileComplete) {
      console.log('Redirecting to profile wizard - profile not complete');
      setLocation('/profile-wizard');
      return;
    }

    // If user is authenticated but accessed auth pages, redirect to library
    if (isAuthenticated && (window.location.pathname === '/auth' || window.location.pathname === '/profile-wizard') && isProfileComplete) {
      console.log('User authenticated and profile complete, redirecting to library');
      setLocation('/library');
      return;
    }
  }, [
    isAuthenticated, 
    isLoading, 
    isProfileComplete, 
    profileLoading, 
    requireAuth, 
    requireProfileComplete,
    setLocation,
    user?.id
  ]);

  // Show loading spinner while checking authentication or profile status
  if (isLoading || profileLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900">
        <div className="text-center space-y-4">
          <Loader2 className="h-12 w-12 animate-spin text-white mx-auto" />
          <p className="text-white/80 text-lg">Loading your magical experience...</p>
        </div>
      </div>
    );
  }

  // If auth is required but user is not authenticated, don't render children
  if (requireAuth && !isAuthenticated) {
    return null; // Will redirect in useEffect
  }

  // If profile completion is required but profile is not complete, don't render children
  if (requireProfileComplete && isAuthenticated && !isProfileComplete) {
    return null; // Will redirect in useEffect
  }

  // All checks passed, render the protected content
  return <>{children}</>;
}