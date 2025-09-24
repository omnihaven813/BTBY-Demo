import { useState, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";
import { BillingPortalButton } from "@/components/billing-portal-button";
import { useQuery } from "@tanstack/react-query";
import { 
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from "@/components/ui/navigation-menu";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Menu, User, LogOut, BookOpen, Sparkles, Crown, Trophy, HelpCircle, FileText, Mail } from "lucide-react";

export default function Navigation() {
  const [location, setLocation] = useLocation();
  const { user, signOut, isAuthenticated, authEnabled, getToken } = useAuth();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isSubscribed, setIsSubscribed] = useState(false);

  // Fetch profile completion data for progress indicator
  const { data: profileProgress } = useQuery({
    queryKey: ['/api/profile/get-progress'],
    enabled: isAuthenticated,
    retry: false,
  });

  useEffect(() => {
    // Check subscription status
    const checkSubscription = async () => {
      try {
        const token = await getToken();
        const response = await fetch('/api/me', {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
        const { subscribed } = await response.json();
        setIsSubscribed(subscribed);
      } catch (e) {
        console.error('Failed to check subscription:', e);
      }
    };
    
    if (isAuthenticated) {
      checkSubscription();
    }
  }, [isAuthenticated, getToken]);

  const handleAuthAction = () => {
    if (isAuthenticated) {
      signOut();
    } else {
      setLocation("/login");
    }
  };

  const isActive = (path: string) => location === path || location.startsWith(path);

  return (
    <>
      <nav className="fixed top-0 left-0 right-0 z-50 bg-slate-900/95 backdrop-blur-sm border-b border-white/10">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <Link href="/" className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-gradient-to-r from-purple-500 to-pink-500 rounded-lg flex items-center justify-center">
                <BookOpen className="w-4 h-4 text-white" />
              </div>
              <span className="text-xl font-bold text-white hidden sm:block">
                Bedtime by You
              </span>
            </Link>

            {/* Desktop Navigation */}
            <div className="hidden md:flex items-center space-x-8">
              <NavigationMenu>
                <NavigationMenuList>
                  <NavigationMenuItem>
                    <NavigationMenuTrigger className="bg-transparent text-white hover:text-purple-300">
                      Stories
                    </NavigationMenuTrigger>
                    <NavigationMenuContent>
                      <div className="grid w-[400px] gap-3 p-4">
                        <NavigationMenuLink asChild>
                          <Link
                            href="/library"
                            className="block select-none space-y-1 rounded-md p-3 leading-none no-underline outline-none transition-colors hover:bg-accent hover:text-accent-foreground focus:bg-accent focus:text-accent-foreground"
                          >
                            <div className="text-sm font-medium leading-none">My Library</div>
                            <p className="line-clamp-2 text-sm leading-snug text-muted-foreground">
                              View your personalized bedtime stories
                            </p>
                          </Link>
                        </NavigationMenuLink>
                        <NavigationMenuLink asChild>
                          <Link
                            href="/collections"
                            className="block select-none space-y-1 rounded-md p-3 leading-none no-underline outline-none transition-colors hover:bg-accent hover:text-accent-foreground focus:bg-accent focus:text-accent-foreground"
                          >
                            <div className="text-sm font-medium leading-none">Story Collections</div>
                            <p className="line-clamp-2 text-sm leading-snug text-muted-foreground">
                              Browse themed story collections and previews
                            </p>
                          </Link>
                        </NavigationMenuLink>
                        <NavigationMenuLink asChild>
                          <Link
                            href="/story-form"
                            className="block select-none space-y-1 rounded-md p-3 leading-none no-underline outline-none transition-colors hover:bg-accent hover:text-accent-foreground focus:bg-accent focus:text-accent-foreground"
                          >
                            <div className="text-sm font-medium leading-none">Create Story</div>
                            <p className="line-clamp-2 text-sm leading-snug text-muted-foreground">
                              Generate a personalized bedtime story
                            </p>
                          </Link>
                        </NavigationMenuLink>
                        <NavigationMenuLink asChild>
                          <Link
                            href="/unlimited-stories"
                            className="block select-none space-y-1 rounded-md p-3 leading-none no-underline outline-none transition-colors hover:bg-accent hover:text-accent-foreground focus:bg-accent focus:text-accent-foreground"
                          >
                            <div className="text-sm font-medium leading-none">Unlimited Stories</div>
                            <p className="line-clamp-2 text-sm leading-snug text-muted-foreground">
                              Monthly subscription for unlimited stories
                            </p>
                          </Link>
                        </NavigationMenuLink>
                      </div>
                    </NavigationMenuContent>
                  </NavigationMenuItem>

                  <NavigationMenuItem>
                    <NavigationMenuTrigger className="bg-transparent text-white hover:text-purple-300">
                      Premium
                    </NavigationMenuTrigger>
                    <NavigationMenuContent>
                      <div className="grid w-[400px] gap-3 p-4">
                        <NavigationMenuLink asChild>
                          <Link
                            href="/voice-cloning"
                            className="block select-none space-y-1 rounded-md p-3 leading-none no-underline outline-none transition-colors hover:bg-accent hover:text-accent-foreground focus:bg-accent focus:text-accent-foreground"
                          >
                            <div className="text-sm font-medium leading-none">Voice Cloning</div>
                            <p className="line-clamp-2 text-sm leading-snug text-muted-foreground">
                              Clone your voice for personalized narration
                            </p>
                          </Link>
                        </NavigationMenuLink>
                        <NavigationMenuLink asChild>
                          <Link
                            href="/achievements"
                            className="block select-none space-y-1 rounded-md p-3 leading-none no-underline outline-none transition-colors hover:bg-accent hover:text-accent-foreground focus:bg-accent focus:text-accent-foreground"
                          >
                            <div className="text-sm font-medium leading-none">Achievements</div>
                            <p className="line-clamp-2 text-sm leading-snug text-muted-foreground">
                              Unlock badges and track reading progress
                            </p>
                          </Link>
                        </NavigationMenuLink>
                      </div>
                    </NavigationMenuContent>
                  </NavigationMenuItem>
                </NavigationMenuList>
              </NavigationMenu>

              <Link 
                href="/checkout" 
                className={`text-sm font-medium transition-colors ${
                  isActive("/checkout") ? "text-purple-300" : "text-white hover:text-purple-300"
                }`}
              >
                Pricing
              </Link>
              
              {isSubscribed && (
                <>
                  <Link 
                    href="/create-story" 
                    className={`text-sm font-medium transition-colors ${
                      isActive("/create-story") ? "text-purple-300" : "text-white hover:text-purple-300"
                    }`}
                  >
                    Create Story
                  </Link>
                  <BillingPortalButton />
                </>
              )}
            </div>

            {/* Auth Button & Mobile Menu */}
            <div className="flex items-center space-x-4">
              {/* Desktop Profile Dropdown */}
              <div className="hidden md:flex items-center space-x-2">
                {isAuthenticated ? (
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-white hover:bg-white/10 p-2 rounded-full relative"
                        data-testid="button-profile-dropdown"
                      >
                        {/* Progress ring around avatar */}
                        {profileProgress && !profileProgress.isComplete && (
                          <div className="absolute inset-0 rounded-full">
                            <svg className="w-12 h-12 transform -rotate-90" viewBox="0 0 100 100">
                              {/* Background circle */}
                              <circle
                                cx="50"
                                cy="50"
                                r="45"
                                stroke="rgba(255, 255, 255, 0.2)"
                                strokeWidth="4"
                                fill="none"
                              />
                              {/* Progress circle */}
                              <circle
                                cx="50"
                                cy="50"
                                r="45"
                                stroke="#10b981"
                                strokeWidth="4"
                                fill="none"
                                strokeDasharray={`${2 * Math.PI * 45}`}
                                strokeDashoffset={`${2 * Math.PI * 45 * (1 - (profileProgress.profileCompletePercentage || 0) / 100)}`}
                                className="transition-all duration-300 ease-in-out"
                              />
                            </svg>
                          </div>
                        )}
                        <div className="w-8 h-8 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center relative z-10">
                          <User className="w-4 h-4 text-white" />
                        </div>
                        {/* Profile completion percentage badge */}
                        {profileProgress && !profileProgress.isComplete && (
                          <div className="absolute -top-1 -right-1 bg-green-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center font-semibold border-2 border-slate-900">
                            {profileProgress.profileCompletePercentage || 0}%
                          </div>
                        )}
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-48">
                      <DropdownMenuItem asChild>
                        <Link href="/account" className="flex items-center w-full" data-testid="dropdown-account">
                          <User className="w-4 h-4 mr-2" />
                          Account
                          {profileProgress && !profileProgress.isComplete && (
                            <div className="ml-auto bg-green-100 text-green-700 text-xs px-2 py-1 rounded-full">
                              {profileProgress.profileCompletePercentage || 0}% complete
                            </div>
                          )}
                        </Link>
                      </DropdownMenuItem>
                      <DropdownMenuItem asChild>
                        <Link href="/faq" className="flex items-center w-full" data-testid="dropdown-faq">
                          <HelpCircle className="w-4 h-4 mr-2" />
                          FAQ
                        </Link>
                      </DropdownMenuItem>
                      <DropdownMenuItem asChild>
                        <Link href="/terms-of-service" className="flex items-center w-full" data-testid="dropdown-terms">
                          <FileText className="w-4 h-4 mr-2" />
                          Terms and Conditions
                        </Link>
                      </DropdownMenuItem>
                      <DropdownMenuItem asChild>
                        <Link href="/contact" className="flex items-center w-full" data-testid="dropdown-contact">
                          <Mail className="w-4 h-4 mr-2" />
                          Contact
                        </Link>
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem 
                        onClick={() => signOut()}
                        className="text-red-600 focus:text-red-600"
                        data-testid="dropdown-logout"
                      >
                        <LogOut className="w-4 h-4 mr-2" />
                        Logout
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                ) : (
                  <Button
                    onClick={() => setLocation('/login')}
                    variant="outline"
                    size="sm"
                    className="border-white/20 text-white hover:bg-white/10"
                    data-testid="button-login"
                  >
                    <User className="w-4 h-4 mr-2" />
                    Login
                  </Button>
                )}
              </div>

              {/* Mobile Menu */}
              <Sheet open={isMobileMenuOpen} onOpenChange={setIsMobileMenuOpen}>
                <SheetTrigger asChild className="md:hidden">
                  <Button variant="ghost" size="sm" className="text-white">
                    <Menu className="w-5 h-5" />
                  </Button>
                </SheetTrigger>
                <SheetContent side="right" className="bg-slate-900 border-white/20">
                  <div className="flex flex-col space-y-6 mt-8">
                    <Link 
                      href="/account"
                      className="text-white/80 hover:text-white transition-colors px-3 py-2 rounded-lg hover:bg-white/10 border border-white/20 flex items-center"
                      data-testid="nav-account-mobile"
                      onClick={() => setIsMobileMenuOpen(false)}
                    >
                      {isAuthenticated ? (
                        <>
                          <div className="w-6 h-6 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center mr-2 relative">
                            <User className="w-3 h-3 text-white" />
                            {profileProgress && !profileProgress.isComplete && (
                              <div className="absolute -top-1 -right-1 bg-green-500 text-white text-xs rounded-full w-4 h-4 flex items-center justify-center font-semibold">
                                {profileProgress.profileCompletePercentage || 0}%
                              </div>
                            )}
                          </div>
                          My Profile
                          {profileProgress && !profileProgress.isComplete && (
                            <div className="ml-auto text-xs text-green-600 font-medium">
                              {profileProgress.profileCompletePercentage || 0}% complete
                            </div>
                          )}
                        </>
                      ) : (
                        <>
                          <User className="w-4 h-4 mr-2" />
                          My Account
                        </>
                      )}
                    </Link>
                    
                    <div className="space-y-4">
                      <h3 className="text-white font-medium">Stories</h3>
                      <div className="space-y-3 ml-4">
                        <Link
                          href="/library"
                          className="block text-white/80 hover:text-purple-300 transition-colors"
                          onClick={() => setIsMobileMenuOpen(false)}
                        >
                          My Library
                        </Link>
                        <Link
                          href="/collections"
                          className="block text-white/80 hover:text-purple-300 transition-colors"
                          onClick={() => setIsMobileMenuOpen(false)}
                        >
                          Story Collections
                        </Link>
                        <Link
                          href="/story-form"
                          className="block text-white/80 hover:text-purple-300 transition-colors"
                          onClick={() => setIsMobileMenuOpen(false)}
                        >
                          Create Story
                        </Link>
                        <Link
                          href="/unlimited-stories"
                          className="block text-white/80 hover:text-purple-300 transition-colors"
                          onClick={() => setIsMobileMenuOpen(false)}
                        >
                          Unlimited Stories
                        </Link>
                      </div>
                    </div>

                    <div className="space-y-4">
                      <h3 className="text-white font-medium">Premium</h3>
                      <div className="space-y-3 ml-4">
                        <Link
                          href="/voice-cloning"
                          className="block text-white/80 hover:text-purple-300 transition-colors"
                          onClick={() => setIsMobileMenuOpen(false)}
                        >
                          Voice Cloning
                        </Link>
                        <Link
                          href="/achievements"
                          className="block text-white/80 hover:text-purple-300 transition-colors"
                          onClick={() => setIsMobileMenuOpen(false)}
                        >
                          Achievements
                        </Link>
                      </div>
                    </div>

                    <Link
                      href="/checkout"
                      className="block text-white/80 hover:text-purple-300 transition-colors"
                      onClick={() => setIsMobileMenuOpen(false)}
                    >
                      Pricing
                    </Link>
                    
                    {isSubscribed && (
                      <>
                        <Link
                          href="/create-story"
                          className="block text-white/80 hover:text-purple-300 transition-colors"
                          onClick={() => setIsMobileMenuOpen(false)}
                        >
                          Create Story
                        </Link>
                        <div className="px-3">
                          <BillingPortalButton />
                        </div>
                      </>
                    )}

                    <div className="border-t border-white/10 pt-6">
                      <Button
                        onClick={() => {
                          handleAuthAction();
                          setIsMobileMenuOpen(false);
                        }}
                        variant={isAuthenticated ? "outline" : "default"}
                        className={`w-full ${isAuthenticated ? "border-white/20 text-white hover:bg-white/10" : "btn-primary"}`}
                        data-testid={isAuthenticated ? "button-logout-mobile" : "button-login-mobile"}
                      >
                        {isAuthenticated ? (
                          <>
                            <LogOut className="w-4 h-4 mr-2" />
                            Logout
                          </>
                        ) : (
                          <>
                            <User className="w-4 h-4 mr-2" />
                            Login
                          </>
                        )}
                      </Button>
                    </div>
                  </div>
                </SheetContent>
              </Sheet>
            </div>
          </div>
        </div>
      </nav>

    </>
  );
}