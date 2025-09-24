import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { 
  User, 
  Baby, 
  BookOpen, 
  Bell, 
  CheckCircle, 
  ChevronRight, 
  ChevronLeft,
  Star
} from "lucide-react";

// Schema for the account wizard form
const accountWizardSchema = z.object({
  parentName: z.string().min(1, "Your name is required"),
  timezone: z.string().optional(),
  locale: z.string().default("en"),
  marketingOptIn: z.boolean().default(false),
  notificationPrefs: z.object({
    email: z.boolean().default(true),
    newFeatures: z.boolean().default(false),
    tips: z.boolean().default(true)
  }),
  defaultStoryPrefs: z.object({
    tone: z.enum(["gentle", "adventurous", "funny", "educational"]),
    storyLength: z.enum(["short", "medium", "long"]),
    includeEducational: z.boolean().default(false)
  }),
  primaryChildProfile: z.object({
    name: z.string().min(1, "Child's name is required"),
    age: z.number().min(3, "Age must be at least 3").max(12, "Age must be 12 or under"),
    gender: z.enum(["girl", "boy", "non-binary", "prefer-not-to-say"]).optional(),
    interests: z.array(z.string()).min(1, "Please add at least one interest"),
    readingLevel: z.enum(["early", "beginner", "intermediate", "advanced"]).optional(),
    allergies: z.string().nullable().optional(),
    favoriteCharacters: z.array(z.string()).optional()
  })
});

type AccountWizardData = z.infer<typeof accountWizardSchema>;

interface AccountWizardProps {
  onComplete: () => void;
}

export default function AccountWizard({ onComplete }: AccountWizardProps) {
  const [currentStep, setCurrentStep] = useState(1);
  const [completionPercentage, setCompletionPercentage] = useState(0);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Predefined interests for easy selection
  const commonInterests = [
    "Animals", "Space", "Dinosaurs", "Magic", "Adventure", "Princess", "Pirates", 
    "Sports", "Music", "Art", "Science", "Robots", "Fairy tales", "Mystery", 
    "Fantasy", "Ocean", "Forest", "Cars", "Trains", "Books"
  ];

  // Fetch existing profile data
  const { data: profileData, isLoading } = useQuery({
    queryKey: ['/api/profile/get-progress'],
    retry: false,
  });

  const form = useForm<AccountWizardData>({
    resolver: zodResolver(accountWizardSchema),
    defaultValues: {
      parentName: '',
      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
      locale: 'en',
      marketingOptIn: false,
      notificationPrefs: {
        email: true,
        newFeatures: false,
        tips: true
      },
      defaultStoryPrefs: {
        tone: 'gentle',
        storyLength: 'medium',
        includeEducational: false
      },
      primaryChildProfile: {
        name: '',
        age: 5,
        gender: 'prefer-not-to-say',
        interests: [],
        readingLevel: 'beginner',
        allergies: '',
        favoriteCharacters: []
      }
    }
  });

  // Load existing profile data when available
  useEffect(() => {
    if (profileData?.profileData) {
      const data = profileData.profileData;
      
      form.reset({
        parentName: data.parentName || '',
        timezone: data.timezone || Intl.DateTimeFormat().resolvedOptions().timeZone,
        locale: data.locale || 'en',
        marketingOptIn: data.marketingOptIn || false,
        notificationPrefs: data.notificationPrefs || {
          email: true,
          newFeatures: false,
          tips: true
        },
        defaultStoryPrefs: data.defaultStoryPrefs || {
          tone: 'gentle',
          storyLength: 'medium',
          includeEducational: false
        },
        primaryChildProfile: data.primaryChildProfile || {
          name: '',
          age: 5,
          gender: 'prefer-not-to-say',
          interests: [],
          readingLevel: 'beginner',
          allergies: '',
          favoriteCharacters: []
        }
      });
      
      setCompletionPercentage(profileData.profileCompletePercentage || 0);
      if (profileData.currentStep) {
        setCurrentStep(Math.min(profileData.currentStep + 1, 4));
      }
    }
  }, [profileData, form]);

  // Save progress mutation
  const saveProgressMutation = useMutation({
    mutationFn: async (data: Partial<AccountWizardData>) => {
      return await apiRequest("POST", "/api/profile/save-progress", data);
    },
    onSuccess: (response) => {
      if (response.isComplete) {
        setCompletionPercentage(100);
      }
      queryClient.invalidateQueries({ queryKey: ['/api/profile/get-progress'] });
    },
    onError: (error) => {
      console.error('Save progress error:', error);
      toast({
        title: "Failed to save progress",
        description: "Please try again.",
        variant: "destructive",
      });
    }
  });

  // Complete profile mutation
  const completeProfileMutation = useMutation({
    mutationFn: async (data: AccountWizardData) => {
      return await apiRequest("POST", "/api/profile/complete", data);
    },
    onSuccess: () => {
      toast({
        title: "Profile completed! ✨",
        description: "Your account is now fully set up.",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/me'] });
      queryClient.invalidateQueries({ queryKey: ['/api/profile/get-progress'] });
      onComplete();
    },
    onError: (error) => {
      console.error('Complete profile error:', error);
      toast({
        title: "Failed to complete profile",
        description: "Please try again.",
        variant: "destructive",
      });
    }
  });

  const handleStepSubmit = async () => {
    // Validate only current step's fields
    const fieldsToValidate = getStepFields(currentStep);
    const isValid = await form.trigger(fieldsToValidate);
    
    if (!isValid) {
      toast({
        title: "Validation Error",
        description: "Please fill in all required fields correctly.",
        variant: "destructive",
      });
      return; // Don't proceed if validation fails
    }

    const data = form.getValues();
    const stepData = getStepData(currentStep, data);
    
    try {
      if (currentStep < 4) {
        // Save progress and move to next step
        await saveProgressMutation.mutateAsync(stepData);
        setCurrentStep(currentStep + 1);
      } else {
        // Complete the profile
        await completeProfileMutation.mutateAsync(data);
      }
    } catch (error) {
      // Error handling is already done in the mutations
      console.error('Step submission error:', error);
      toast({
        title: "Error",
        description: "Something went wrong. Please try again.",
        variant: "destructive",
      });
    }
  };

  const getStepFields = (step: number): string[] => {
    switch (step) {
      case 1:
        return ['parentName', 'timezone', 'locale'];
      case 2:
        return ['primaryChildProfile'];
      case 3:
        return ['defaultStoryPrefs'];
      case 4:
        return ['notificationPrefs', 'marketingOptIn'];
      default:
        return [];
    }
  };

  const getStepData = (step: number, data: AccountWizardData): Partial<AccountWizardData> => {
    switch (step) {
      case 1:
        return {
          parentName: data.parentName,
          timezone: data.timezone,
          locale: data.locale
        };
      case 2:
        return {
          primaryChildProfile: data.primaryChildProfile
        };
      case 3:
        return {
          defaultStoryPrefs: data.defaultStoryPrefs
        };
      case 4:
        return {
          notificationPrefs: data.notificationPrefs,
          marketingOptIn: data.marketingOptIn
        };
      default:
        return data;
    }
  };

  const addInterest = (interest: string) => {
    const currentInterests = form.getValues('primaryChildProfile.interests');
    if (!currentInterests.includes(interest)) {
      form.setValue('primaryChildProfile.interests', [...currentInterests, interest]);
    }
  };

  const removeInterest = (interest: string) => {
    const currentInterests = form.getValues('primaryChildProfile.interests');
    form.setValue('primaryChildProfile.interests', currentInterests.filter(i => i !== interest));
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 flex items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardContent className="flex flex-col items-center justify-center p-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mb-4"></div>
            <p className="text-center text-gray-600">Loading your profile...</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  const steps = [
    { number: 1, title: "About You", icon: User, description: "Tell us about yourself" },
    { number: 2, title: "Your Child", icon: Baby, description: "Share your child's details" },
    { number: 3, title: "Story Preferences", icon: BookOpen, description: "Choose story settings" },
    { number: 4, title: "Notifications", icon: Bell, description: "Set your preferences" }
  ];

  const currentStepInfo = steps[currentStep - 1];

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 p-4">
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-2xl mx-auto">
          {/* Header */}
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-white mb-2">Complete Your Profile</h1>
            <p className="text-blue-100">Let's set up your account to create amazing personalized stories</p>
          </div>

          {/* Progress */}
          <Card className="mb-6">
            <CardContent className="p-6">
              <div className="flex justify-between items-center mb-4">
                <span className="text-sm font-medium text-gray-600">
                  Step {currentStep} of {steps.length}
                </span>
                <span className="text-sm font-medium text-gray-600">
                  {Math.round((currentStep / steps.length) * 100)}% Complete
                </span>
              </div>
              <Progress value={(currentStep / steps.length) * 100} className="h-2" />
              
              <div className="flex justify-between mt-6">
                {steps.map((step) => (
                  <div 
                    key={step.number}
                    className={`flex flex-col items-center ${
                      step.number <= currentStep ? 'text-blue-600' : 'text-gray-400'
                    }`}
                  >
                    <div className={`rounded-full p-2 mb-2 ${
                      step.number <= currentStep ? 'bg-blue-100' : 'bg-gray-100'
                    }`}>
                      <step.icon className="h-4 w-4" />
                    </div>
                    <span className="text-xs font-medium text-center">{step.title}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Current Step Form */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <currentStepInfo.icon className="h-5 w-5 text-blue-600" />
                {currentStepInfo.title}
              </CardTitle>
              <CardDescription>{currentStepInfo.description}</CardDescription>
            </CardHeader>
            <CardContent>
              <Form {...form}>
                <form className="space-y-6">
                  {currentStep === 1 && (
                    <div className="space-y-4">
                      <FormField
                        control={form.control}
                        name="parentName"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Your Name</FormLabel>
                            <FormControl>
                              <Input 
                                placeholder="Enter your name" 
                                {...field} 
                                data-testid="input-parent-name"
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <FormField
                        control={form.control}
                        name="timezone"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Timezone (Optional)</FormLabel>
                            <FormControl>
                              <Input 
                                placeholder="Auto-detected timezone" 
                                {...field} 
                                data-testid="input-timezone"
                              />
                            </FormControl>
                            <FormDescription>
                              Used for scheduling story deliveries
                            </FormDescription>
                          </FormItem>
                        )}
                      />
                    </div>
                  )}

                  {currentStep === 2 && (
                    <div className="space-y-4">
                      <FormField
                        control={form.control}
                        name="primaryChildProfile.name"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Child's Name</FormLabel>
                            <FormControl>
                              <Input 
                                placeholder="Enter your child's name" 
                                {...field} 
                                data-testid="input-child-name"
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="primaryChildProfile.age"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Child's Age</FormLabel>
                            <Select 
                              onValueChange={(value) => field.onChange(parseInt(value))} 
                              value={field.value?.toString()}
                            >
                              <FormControl>
                                <SelectTrigger data-testid="select-child-age">
                                  <SelectValue placeholder="Select age" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                {[3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((age) => (
                                  <SelectItem key={age} value={age.toString()}>
                                    {age} years old
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="primaryChildProfile.gender"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Gender (Optional)</FormLabel>
                            <Select onValueChange={field.onChange} value={field.value}>
                              <FormControl>
                                <SelectTrigger data-testid="select-child-gender">
                                  <SelectValue placeholder="Select gender" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                <SelectItem value="prefer-not-to-say">Prefer not to say</SelectItem>
                                <SelectItem value="girl">Girl</SelectItem>
                                <SelectItem value="boy">Boy</SelectItem>
                                <SelectItem value="non-binary">Non-binary</SelectItem>
                              </SelectContent>
                            </Select>
                          </FormItem>
                        )}
                      />

                      <div>
                        <FormLabel>Interests</FormLabel>
                        <p className="text-sm text-gray-600 mb-3">
                          Select your child's favorite topics for stories
                        </p>
                        <div className="flex flex-wrap gap-2 mb-3">
                          {commonInterests.map((interest) => (
                            <Badge
                              key={interest}
                              variant={form.watch('primaryChildProfile.interests').includes(interest) ? "default" : "outline"}
                              className="cursor-pointer"
                              onClick={() => {
                                if (form.watch('primaryChildProfile.interests').includes(interest)) {
                                  removeInterest(interest);
                                } else {
                                  addInterest(interest);
                                }
                              }}
                              data-testid={`badge-interest-${interest.toLowerCase()}`}
                            >
                              {interest}
                            </Badge>
                          ))}
                        </div>
                        <div className="flex flex-wrap gap-2 mt-2">
                          {form.watch('primaryChildProfile.interests').map((interest) => (
                            <Badge 
                              key={interest}
                              variant="default" 
                              className="flex items-center gap-1"
                            >
                              <Star className="h-3 w-3" />
                              {interest}
                            </Badge>
                          ))}
                        </div>
                        {form.formState.errors.primaryChildProfile?.interests && (
                          <p className="text-sm text-red-600 mt-1">
                            {form.formState.errors.primaryChildProfile.interests.message}
                          </p>
                        )}
                      </div>
                    </div>
                  )}

                  {currentStep === 3 && (
                    <div className="space-y-4">
                      <FormField
                        control={form.control}
                        name="defaultStoryPrefs.tone"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Preferred Story Tone</FormLabel>
                            <Select onValueChange={field.onChange} value={field.value}>
                              <FormControl>
                                <SelectTrigger data-testid="select-story-tone">
                                  <SelectValue placeholder="Choose tone" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                <SelectItem value="gentle">Gentle & Calming</SelectItem>
                                <SelectItem value="adventurous">Adventurous & Exciting</SelectItem>
                                <SelectItem value="funny">Funny & Playful</SelectItem>
                                <SelectItem value="educational">Educational & Learning</SelectItem>
                              </SelectContent>
                            </Select>
                            <FormDescription>
                              This will be the default tone for new stories
                            </FormDescription>
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="defaultStoryPrefs.storyLength"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Default Story Length</FormLabel>
                            <Select onValueChange={field.onChange} value={field.value}>
                              <FormControl>
                                <SelectTrigger data-testid="select-story-length">
                                  <SelectValue placeholder="Choose length" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                <SelectItem value="short">Short (2-3 pages)</SelectItem>
                                <SelectItem value="medium">Medium (4-6 pages)</SelectItem>
                                <SelectItem value="long">Long (8-12 pages)</SelectItem>
                              </SelectContent>
                            </Select>
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="defaultStoryPrefs.includeEducational"
                        render={({ field }) => (
                          <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3">
                            <div className="space-y-0.5">
                              <FormLabel>Include Educational Elements</FormLabel>
                              <FormDescription>
                                Add learning opportunities to stories
                              </FormDescription>
                            </div>
                            <FormControl>
                              <Switch 
                                checked={field.value} 
                                onCheckedChange={field.onChange}
                                data-testid="switch-include-educational"
                              />
                            </FormControl>
                          </FormItem>
                        )}
                      />
                    </div>
                  )}

                  {currentStep === 4 && (
                    <div className="space-y-4">
                      <FormField
                        control={form.control}
                        name="notificationPrefs.email"
                        render={({ field }) => (
                          <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3">
                            <div className="space-y-0.5">
                              <FormLabel>Email Notifications</FormLabel>
                              <FormDescription>
                                Get notified when your stories are ready
                              </FormDescription>
                            </div>
                            <FormControl>
                              <Switch 
                                checked={field.value} 
                                onCheckedChange={field.onChange}
                                data-testid="switch-email-notifications"
                              />
                            </FormControl>
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="notificationPrefs.tips"
                        render={({ field }) => (
                          <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3">
                            <div className="space-y-0.5">
                              <FormLabel>Storytelling Tips</FormLabel>
                              <FormDescription>
                                Receive helpful tips and ideas for bedtime stories
                              </FormDescription>
                            </div>
                            <FormControl>
                              <Switch 
                                checked={field.value} 
                                onCheckedChange={field.onChange}
                                data-testid="switch-tips"
                              />
                            </FormControl>
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="notificationPrefs.newFeatures"
                        render={({ field }) => (
                          <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3">
                            <div className="space-y-0.5">
                              <FormLabel>New Features</FormLabel>
                              <FormDescription>
                                Be the first to know about new features
                              </FormDescription>
                            </div>
                            <FormControl>
                              <Switch 
                                checked={field.value} 
                                onCheckedChange={field.onChange}
                                data-testid="switch-new-features"
                              />
                            </FormControl>
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="marketingOptIn"
                        render={({ field }) => (
                          <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3">
                            <div className="space-y-0.5">
                              <FormLabel>Marketing Updates</FormLabel>
                              <FormDescription>
                                Receive occasional updates about special offers
                              </FormDescription>
                            </div>
                            <FormControl>
                              <Switch 
                                checked={field.value} 
                                onCheckedChange={field.onChange}
                                data-testid="switch-marketing"
                              />
                            </FormControl>
                          </FormItem>
                        )}
                      />
                    </div>
                  )}
                </form>
              </Form>

              {/* Navigation */}
              <div className="flex justify-between mt-8 pt-6 border-t">
                <Button
                  variant="outline"
                  onClick={() => setCurrentStep(Math.max(1, currentStep - 1))}
                  disabled={currentStep === 1}
                  data-testid="button-back"
                >
                  <ChevronLeft className="h-4 w-4 mr-2" />
                  Back
                </Button>
                
                <Button
                  onClick={handleStepSubmit}
                  disabled={saveProgressMutation.isPending || completeProfileMutation.isPending}
                  data-testid="button-next"
                >
                  {saveProgressMutation.isPending || completeProfileMutation.isPending ? (
                    "Saving..."
                  ) : currentStep === 4 ? (
                    <>
                      <CheckCircle className="h-4 w-4 mr-2" />
                      Complete Profile
                    </>
                  ) : (
                    <>
                      Next
                      <ChevronRight className="h-4 w-4 ml-2" />
                    </>
                  )}
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}