import { useState, useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { ArrowLeft, ArrowRight, CheckCircle, User, Settings, Heart, Sparkles } from "lucide-react";

interface ProfileWizardProps {
  onComplete: () => void;
  onClose?: () => void;
}

interface NotificationPrefs {
  email: boolean;
  newFeatures: boolean;
  tips: boolean;
}

interface StoryPrefs {
  tone: "gentle" | "adventurous" | "funny" | "educational";
  storyLength: "short" | "medium" | "long";
  includeEducational: boolean;
}

interface ChildProfile {
  name: string;
  age: number;
  gender?: "girl" | "boy" | "non-binary" | "prefer-not-to-say";
  pronouns?: { subj: string; obj: string; possAdj: string; poss: string };
  interests: string[];
  readingLevel?: "early" | "beginner" | "intermediate" | "advanced";
  allergies?: string | null;
  favoriteCharacters?: string[];
}

export default function ProfileWizard({ onComplete, onClose }: ProfileWizardProps) {
  const { user, getToken } = useAuth();
  const { toast } = useToast();
  const [currentStep, setCurrentStep] = useState(1);
  const [isLoading, setIsLoading] = useState(false);

  // Form state
  const [parentName, setParentName] = useState("");
  const [timezone, setTimezone] = useState("");
  const [locale, setLocale] = useState("en");
  const [marketingOptIn, setMarketingOptIn] = useState(false);
  
  const [notificationPrefs, setNotificationPrefs] = useState<NotificationPrefs>({
    email: true,
    newFeatures: true,
    tips: true,
  });

  const [storyPrefs, setStoryPrefs] = useState<StoryPrefs>({
    tone: "gentle",
    storyLength: "medium",
    includeEducational: true,
  });

  const [childProfile, setChildProfile] = useState<ChildProfile>({
    name: "",
    age: 5,
    gender: "prefer-not-to-say",
    interests: [],
    readingLevel: "beginner",
    allergies: null,
    favoriteCharacters: [],
  });

  const [newInterest, setNewInterest] = useState("");
  const [newCharacter, setNewCharacter] = useState("");

  useEffect(() => {
    // Auto-detect timezone
    const detectedTimezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    setTimezone(detectedTimezone);

    // Pre-fill parent name if available
    if (user?.parentName) {
      setParentName(user.parentName);
    }
  }, [user]);

  const totalSteps = 4;
  const progress = (currentStep / totalSteps) * 100;

  const addInterest = () => {
    if (newInterest.trim() && !childProfile.interests.includes(newInterest.trim())) {
      setChildProfile(prev => ({
        ...prev,
        interests: [...prev.interests, newInterest.trim()]
      }));
      setNewInterest("");
    }
  };

  const removeInterest = (interest: string) => {
    setChildProfile(prev => ({
      ...prev,
      interests: prev.interests.filter(i => i !== interest)
    }));
  };

  const addCharacter = () => {
    if (newCharacter.trim() && !childProfile.favoriteCharacters?.includes(newCharacter.trim())) {
      setChildProfile(prev => ({
        ...prev,
        favoriteCharacters: [...(prev.favoriteCharacters || []), newCharacter.trim()]
      }));
      setNewCharacter("");
    }
  };

  const removeCharacter = (character: string) => {
    setChildProfile(prev => ({
      ...prev,
      favoriteCharacters: prev.favoriteCharacters?.filter(c => c !== character) || []
    }));
  };

  const updatePronouns = (gender: string) => {
    const pronounMap = {
      "girl": { subj: "she", obj: "her", possAdj: "her", poss: "hers" },
      "boy": { subj: "he", obj: "him", possAdj: "his", poss: "his" },
      "non-binary": { subj: "they", obj: "them", possAdj: "their", poss: "theirs" },
      "prefer-not-to-say": { subj: "they", obj: "them", possAdj: "their", poss: "theirs" },
    };
    
    setChildProfile(prev => ({
      ...prev,
      gender: gender as ChildProfile["gender"],
      pronouns: pronounMap[gender as keyof typeof pronounMap]
    }));
  };

  const validateCurrentStep = () => {
    switch (currentStep) {
      case 1:
        return parentName.trim().length > 0;
      case 2:
        return true; // Preferences are optional
      case 3:
        return true; // Notification preferences are optional
      case 4:
        return childProfile.name.trim().length > 0 && childProfile.age > 0;
      default:
        return true;
    }
  };

  const nextStep = () => {
    if (validateCurrentStep() && currentStep < totalSteps) {
      setCurrentStep(prev => prev + 1);
    }
  };

  const prevStep = () => {
    if (currentStep > 1) {
      setCurrentStep(prev => prev - 1);
    }
  };

  const handleSubmit = async () => {
    if (!validateCurrentStep()) {
      toast({
        variant: "destructive",
        title: "Please complete required fields",
        description: "Fill in all required information before proceeding.",
      });
      return;
    }

    setIsLoading(true);

    try {
      const token = await getToken();
      const response = await fetch('/api/profile/complete', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          parentName,
          timezone,
          locale,
          marketingOptIn,
          notificationPrefs,
          defaultStoryPrefs: storyPrefs,
          primaryChildProfile: childProfile
        })
      });

      if (response.ok) {
        toast({
          title: "Profile Complete!",
          description: "Your profile has been set up successfully. You can now create personalized stories!",
        });
        onComplete();
      } else {
        const error = await response.text();
        toast({
          variant: "destructive",
          title: "Profile Setup Failed",
          description: error || "Failed to save profile information",
        });
      }
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "An unexpected error occurred. Please try again.",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const renderStep = () => {
    switch (currentStep) {
      case 1:
        return (
          <div className="space-y-6">
            <div className="text-center space-y-2">
              <User className="w-12 h-12 text-primary mx-auto" />
              <h3 className="text-xl font-semibold">Basic Information</h3>
              <p className="text-muted-foreground">Let's start with some basic details about you</p>
            </div>

            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="parentName">Your Name *</Label>
                <Input
                  id="parentName"
                  type="text"
                  placeholder="Enter your name"
                  value={parentName}
                  onChange={(e) => setParentName(e.target.value)}
                  data-testid="input-parent-name"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="timezone">Timezone</Label>
                <Select value={timezone} onValueChange={setTimezone}>
                  <SelectTrigger data-testid="select-timezone">
                    <SelectValue placeholder="Select your timezone" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="America/New_York">Eastern Time (ET)</SelectItem>
                    <SelectItem value="America/Chicago">Central Time (CT)</SelectItem>
                    <SelectItem value="America/Denver">Mountain Time (MT)</SelectItem>
                    <SelectItem value="America/Los_Angeles">Pacific Time (PT)</SelectItem>
                    <SelectItem value="Europe/London">London (GMT)</SelectItem>
                    <SelectItem value="Europe/Paris">Paris (CET)</SelectItem>
                    <SelectItem value="Asia/Tokyo">Tokyo (JST)</SelectItem>
                    <SelectItem value="Australia/Sydney">Sydney (AEST)</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="locale">Language</Label>
                <Select value={locale} onValueChange={setLocale}>
                  <SelectTrigger data-testid="select-locale">
                    <SelectValue placeholder="Select your language" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="en">English</SelectItem>
                    <SelectItem value="es">Spanish</SelectItem>
                    <SelectItem value="fr">French</SelectItem>
                    <SelectItem value="de">German</SelectItem>
                    <SelectItem value="it">Italian</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
        );

      case 2:
        return (
          <div className="space-y-6">
            <div className="text-center space-y-2">
              <Sparkles className="w-12 h-12 text-primary mx-auto" />
              <h3 className="text-xl font-semibold">Story Preferences</h3>
              <p className="text-muted-foreground">Set your default preferences for bedtime stories</p>
            </div>

            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="tone">Story Tone</Label>
                <Select value={storyPrefs.tone} onValueChange={(value) => setStoryPrefs(prev => ({ ...prev, tone: value as StoryPrefs["tone"] }))}>
                  <SelectTrigger data-testid="select-story-tone">
                    <SelectValue placeholder="Select story tone" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="gentle">Gentle & Calming</SelectItem>
                    <SelectItem value="adventurous">Adventurous & Exciting</SelectItem>
                    <SelectItem value="funny">Funny & Playful</SelectItem>
                    <SelectItem value="educational">Educational & Learning</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="storyLength">Story Length</Label>
                <Select value={storyPrefs.storyLength} onValueChange={(value) => setStoryPrefs(prev => ({ ...prev, storyLength: value as StoryPrefs["storyLength"] }))}>
                  <SelectTrigger data-testid="select-story-length">
                    <SelectValue placeholder="Select story length" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="short">Short (2-3 minutes)</SelectItem>
                    <SelectItem value="medium">Medium (5-7 minutes)</SelectItem>
                    <SelectItem value="long">Long (10-15 minutes)</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="flex items-center justify-between p-4 border rounded-lg">
                <div className="space-y-1">
                  <Label htmlFor="includeEducational">Include Educational Elements</Label>
                  <p className="text-sm text-muted-foreground">Add learning opportunities to stories</p>
                </div>
                <Switch
                  id="includeEducational"
                  checked={storyPrefs.includeEducational}
                  onCheckedChange={(checked) => setStoryPrefs(prev => ({ ...prev, includeEducational: checked }))}
                  data-testid="switch-educational"
                />
              </div>
            </div>
          </div>
        );

      case 3:
        return (
          <div className="space-y-6">
            <div className="text-center space-y-2">
              <Settings className="w-12 h-12 text-primary mx-auto" />
              <h3 className="text-xl font-semibold">Notifications</h3>
              <p className="text-muted-foreground">Choose how you'd like to stay updated</p>
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 border rounded-lg">
                <div className="space-y-1">
                  <Label htmlFor="emailNotifs">Email Notifications</Label>
                  <p className="text-sm text-muted-foreground">Receive story updates and account information</p>
                </div>
                <Switch
                  id="emailNotifs"
                  checked={notificationPrefs.email}
                  onCheckedChange={(checked) => setNotificationPrefs(prev => ({ ...prev, email: checked }))}
                  data-testid="switch-email-notifications"
                />
              </div>

              <div className="flex items-center justify-between p-4 border rounded-lg">
                <div className="space-y-1">
                  <Label htmlFor="newFeatures">New Features</Label>
                  <p className="text-sm text-muted-foreground">Be the first to know about new story features</p>
                </div>
                <Switch
                  id="newFeatures"
                  checked={notificationPrefs.newFeatures}
                  onCheckedChange={(checked) => setNotificationPrefs(prev => ({ ...prev, newFeatures: checked }))}
                  data-testid="switch-new-features"
                />
              </div>

              <div className="flex items-center justify-between p-4 border rounded-lg">
                <div className="space-y-1">
                  <Label htmlFor="tips">Tips & Suggestions</Label>
                  <p className="text-sm text-muted-foreground">Get helpful parenting and storytelling tips</p>
                </div>
                <Switch
                  id="tips"
                  checked={notificationPrefs.tips}
                  onCheckedChange={(checked) => setNotificationPrefs(prev => ({ ...prev, tips: checked }))}
                  data-testid="switch-tips"
                />
              </div>

              <div className="flex items-center justify-between p-4 border rounded-lg">
                <div className="space-y-1">
                  <Label htmlFor="marketing">Marketing Emails</Label>
                  <p className="text-sm text-muted-foreground">Receive promotional offers and newsletters</p>
                </div>
                <Switch
                  id="marketing"
                  checked={marketingOptIn}
                  onCheckedChange={setMarketingOptIn}
                  data-testid="switch-marketing"
                />
              </div>
            </div>
          </div>
        );

      case 4:
        return (
          <div className="space-y-6">
            <div className="text-center space-y-2">
              <Heart className="w-12 h-12 text-primary mx-auto" />
              <h3 className="text-xl font-semibold">Your Child's Profile</h3>
              <p className="text-muted-foreground">Tell us about your little one to create personalized stories</p>
            </div>

            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="childName">Child's Name *</Label>
                  <Input
                    id="childName"
                    type="text"
                    placeholder="Enter child's name"
                    value={childProfile.name}
                    onChange={(e) => setChildProfile(prev => ({ ...prev, name: e.target.value }))}
                    data-testid="input-child-name"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="childAge">Age *</Label>
                  <Input
                    id="childAge"
                    type="number"
                    min="1"
                    max="18"
                    placeholder="Age"
                    value={childProfile.age}
                    onChange={(e) => setChildProfile(prev => ({ ...prev, age: parseInt(e.target.value) || 0 }))}
                    data-testid="input-child-age"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="childGender">Gender</Label>
                <Select value={childProfile.gender} onValueChange={updatePronouns}>
                  <SelectTrigger data-testid="select-child-gender">
                    <SelectValue placeholder="Select gender" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="girl">Girl</SelectItem>
                    <SelectItem value="boy">Boy</SelectItem>
                    <SelectItem value="non-binary">Non-binary</SelectItem>
                    <SelectItem value="prefer-not-to-say">Prefer not to say</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="readingLevel">Reading Level</Label>
                <Select value={childProfile.readingLevel} onValueChange={(value) => setChildProfile(prev => ({ ...prev, readingLevel: value as ChildProfile["readingLevel"] }))}>
                  <SelectTrigger data-testid="select-reading-level">
                    <SelectValue placeholder="Select reading level" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="early">Early Reader (Ages 2-4)</SelectItem>
                    <SelectItem value="beginner">Beginner (Ages 4-6)</SelectItem>
                    <SelectItem value="intermediate">Intermediate (Ages 6-8)</SelectItem>
                    <SelectItem value="advanced">Advanced (Ages 8+)</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="interests">Interests & Hobbies</Label>
                <div className="flex gap-2">
                  <Input
                    id="interests"
                    type="text"
                    placeholder="Add an interest (e.g., dinosaurs, princesses, space)"
                    value={newInterest}
                    onChange={(e) => setNewInterest(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && addInterest()}
                    data-testid="input-add-interest"
                  />
                  <Button 
                    type="button" 
                    onClick={addInterest}
                    data-testid="button-add-interest"
                  >
                    Add
                  </Button>
                </div>
                <div className="flex flex-wrap gap-2 mt-2">
                  {childProfile.interests.map((interest, index) => (
                    <Badge
                      key={index}
                      variant="secondary"
                      className="cursor-pointer"
                      onClick={() => removeInterest(interest)}
                      data-testid={`badge-interest-${interest}`}
                    >
                      {interest} ×
                    </Badge>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="favoriteCharacters">Favorite Characters (Optional)</Label>
                <div className="flex gap-2">
                  <Input
                    id="favoriteCharacters"
                    type="text"
                    placeholder="Add a favorite character (e.g., Mickey Mouse, Elsa)"
                    value={newCharacter}
                    onChange={(e) => setNewCharacter(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && addCharacter()}
                    data-testid="input-add-character"
                  />
                  <Button 
                    type="button" 
                    onClick={addCharacter}
                    data-testid="button-add-character"
                  >
                    Add
                  </Button>
                </div>
                <div className="flex flex-wrap gap-2 mt-2">
                  {childProfile.favoriteCharacters?.map((character, index) => (
                    <Badge
                      key={index}
                      variant="outline"
                      className="cursor-pointer"
                      onClick={() => removeCharacter(character)}
                      data-testid={`badge-character-${character}`}
                    >
                      {character} ×
                    </Badge>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="allergies">Allergies or Sensitivities (Optional)</Label>
                <Textarea
                  id="allergies"
                  placeholder="Any food allergies, fears, or sensitive topics to avoid in stories"
                  value={childProfile.allergies || ""}
                  onChange={(e) => setChildProfile(prev => ({ ...prev, allergies: e.target.value || null }))}
                  data-testid="textarea-allergies"
                />
              </div>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>Complete Your Profile</CardTitle>
            <CardDescription>
              Step {currentStep} of {totalSteps} - Set up your account to create personalized stories
            </CardDescription>
          </div>
          {onClose && (
            <Button variant="ghost" size="sm" onClick={onClose} data-testid="button-close-wizard">
              ×
            </Button>
          )}
        </div>
        <div className="space-y-2">
          <div className="flex justify-between text-sm text-muted-foreground">
            <span>Progress</span>
            <span>{Math.round(progress)}%</span>
          </div>
          <Progress value={progress} className="w-full" />
        </div>
      </CardHeader>

      <CardContent>
        <div className="space-y-6">
          {renderStep()}

          <Separator />

          <div className="flex justify-between">
            <Button
              variant="outline"
              onClick={prevStep}
              disabled={currentStep === 1}
              data-testid="button-prev-step"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Previous
            </Button>

            {currentStep < totalSteps ? (
              <Button
                onClick={nextStep}
                disabled={!validateCurrentStep()}
                data-testid="button-next-step"
              >
                Next
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            ) : (
              <Button
                onClick={handleSubmit}
                disabled={!validateCurrentStep() || isLoading}
                data-testid="button-complete-profile"
              >
                {isLoading ? (
                  <>
                    <div className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-b-transparent" />
                    Completing...
                  </>
                ) : (
                  <>
                    <CheckCircle className="w-4 h-4 mr-2" />
                    Complete Profile
                  </>
                )}
              </Button>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}