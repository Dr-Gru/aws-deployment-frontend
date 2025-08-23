import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Progress } from '@/components/ui/progress';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { FileUp, CheckCircle, AlertCircle, Upload, X } from 'lucide-react';
import { useOnboarding, OnboardingRequirement } from '@/hooks/useOnboarding';
import { useAuth } from '@/contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { PaymentDetailsForm } from '@/components/admin/cms/PaymentDetailsForm';

interface FormData {
  [key: string]: string | File | null;
}

export const OnboardingForm = () => {
  const navigate = useNavigate();
  const { userProfile } = useAuth();
  const { 
    requirements, 
    loading, 
    fetchRequirements, 
    submitOnboarding, 
    uploadFile 
  } = useOnboarding();
  
  const [formData, setFormData] = useState<FormData>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [uploading, setUploading] = useState<Record<string, boolean>>({});
  const [submitting, setSubmitting] = useState(false);
  
  // Payment details state
  const [paymentAccountType, setPaymentAccountType] = useState('');
  const [paymentAccountDetails, setPaymentAccountDetails] = useState<any>({});

  useEffect(() => {
    if (userProfile?.role) {
      fetchRequirements(userProfile.role);
    }
  }, [userProfile?.role]);

  // REMOVED: Auto-approval logic that was bypassing admin verification
  // Business users should NEVER be auto-approved - they must go through admin verification
  // Even if no requirements exist, admin approval is still required for security

  const handleInputChange = (requirementId: string, value: string) => {
    setFormData(prev => ({ ...prev, [requirementId]: value }));
    // Clear error when user starts typing
    if (errors[requirementId]) {
      setErrors(prev => ({ ...prev, [requirementId]: '' }));
    }
  };

  const handleFileUpload = async (requirementId: string, file: File) => {
    if (!file) return;

    setUploading(prev => ({ ...prev, [requirementId]: true }));
    try {
      const fileUrl = await uploadFile(file, 'onboarding');
      setFormData(prev => ({ ...prev, [requirementId]: fileUrl }));
      setErrors(prev => ({ ...prev, [requirementId]: '' }));
    } catch (error) {
      console.error('File upload error:', error);
      setErrors(prev => ({ 
        ...prev, 
        [requirementId]: 'Failed to upload file. Please try again.' 
      }));
    } finally {
      setUploading(prev => ({ ...prev, [requirementId]: false }));
    }
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};
    
    requirements.forEach(req => {
      if (req.is_mandatory && !formData[req.id]) {
        newErrors[req.id] = `${req.label} is required`;
      }
      
      // Email validation
      if (req.field_type === 'email' && formData[req.id]) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(formData[req.id] as string)) {
          newErrors[req.id] = 'Please enter a valid email address';
        }
      }
      
      // URL validation
      if (req.field_type === 'url' && formData[req.id]) {
        try {
          new URL(formData[req.id] as string);
        } catch {
          newErrors[req.id] = 'Please enter a valid URL';
        }
      }
    });

    // Validate payment details for business users
    const businessRoles = ['vendor', 'retailer', 'manufacturer'];
    if (userProfile?.role && businessRoles.includes(userProfile.role)) {
      if (!paymentAccountType) {
        newErrors['payment_type'] = 'Payment method is required';
      }
      
      if (paymentAccountType === 'bank_account') {
        if (!paymentAccountDetails.bank_name) newErrors['bank_name'] = 'Bank name is required';
        if (!paymentAccountDetails.account_number) newErrors['account_number'] = 'Account number is required';
        if (!paymentAccountDetails.account_name) newErrors['account_name'] = 'Account holder name is required';
      }
      
      if (paymentAccountType === 'mobile_money') {
        if (!paymentAccountDetails.provider) newErrors['provider'] = 'Mobile money provider is required';
        if (!paymentAccountDetails.phone_number) newErrors['phone_number'] = 'Phone number is required';
        if (!paymentAccountDetails.account_name) newErrors['account_name'] = 'Account name is required';
      }
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }
    
    setSubmitting(true);
    try {
      const submissionData = requirements.map(req => ({
        user_id: userProfile!.id,
        requirement_id: req.id,
        value: req.field_type === 'file' ? null : (formData[req.id] as string || null),
        file_url: req.field_type === 'file' ? (formData[req.id] as string || null) : null,
      })).filter(submission => submission.value || submission.file_url);

      await submitOnboarding(submissionData);
      
      // Update payment details for business users
      const businessRoles = ['vendor', 'retailer', 'manufacturer'];
      if (userProfile?.role && businessRoles.includes(userProfile.role)) {
        const { error: paymentError } = await supabase
          .from('profiles')
          .update({
            payment_account_type: paymentAccountType,
            payment_account_details: paymentAccountDetails,
            payment_details_verified: false,
          })
          .eq('id', userProfile.id);
          
        if (paymentError) {
          console.error('Error saving payment details:', paymentError);
          toast.error('Failed to save payment details');
          return;
        }
      }
      
      toast.success('Application submitted successfully! Awaiting admin review.');
      
      // Update status to submitted (which indicates awaiting review)
      const { error: statusError } = await supabase
        .from('profiles')
        .update({ onboarding_status: 'submitted' })
        .eq('id', userProfile!.id);
        
      if (statusError) {
        console.error('Error updating onboarding status:', statusError);
      }
      
      // No need to reload - real-time subscription will handle the update
    } catch (error) {
      console.error('Submission error:', error);
    } finally {
      setSubmitting(false);
    }
  };

  const renderField = (requirement: OnboardingRequirement) => {
    const value = formData[requirement.id] || '';
    const error = errors[requirement.id];
    const isUploading = uploading[requirement.id];

    switch (requirement.field_type) {
      case 'text':
      case 'email':
      case 'phone':
      case 'url':
        return (
          <Input
            type={requirement.field_type === 'email' ? 'email' : 'text'}
            value={value as string}
            onChange={(e) => handleInputChange(requirement.id, e.target.value)}
            placeholder={requirement.placeholder}
            className={error ? 'border-destructive' : ''}
          />
        );

      case 'textarea':
      case 'rich_text':
        return (
          <Textarea
            value={value as string}
            onChange={(e) => handleInputChange(requirement.id, e.target.value)}
            placeholder={requirement.placeholder}
            rows={4}
            className={error ? 'border-destructive' : ''}
          />
        );

      case 'select':
        const options = requirement.select_options as string[] || [];
        return (
          <Select value={value as string} onValueChange={(val) => handleInputChange(requirement.id, val)}>
            <SelectTrigger className={error ? 'border-destructive' : ''}>
              <SelectValue placeholder={requirement.placeholder || 'Select an option'} />
            </SelectTrigger>
            <SelectContent>
              {options.map((option, index) => (
                <SelectItem key={index} value={option}>
                  {option}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        );

      case 'file':
        return (
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <Input
                type="file"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) {
                    // Validate file size (5MB max)
                    if (file.size > 5 * 1024 * 1024) {
                      setErrors(prev => ({ 
                        ...prev, 
                        [requirement.id]: 'File size must be less than 5MB' 
                      }));
                      return;
                    }
                    handleFileUpload(requirement.id, file);
                  }
                }}
                className="hidden"
                id={`file-${requirement.id}`}
                accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
                disabled={isUploading}
              />
              <Label
                htmlFor={`file-${requirement.id}`}
                className={`flex items-center gap-2 px-4 py-2 border rounded-md cursor-pointer hover:bg-accent transition-colors ${
                  error ? 'border-destructive' : 'border-border'
                } ${isUploading ? 'opacity-50 cursor-not-allowed' : ''}`}
              >
                {isUploading ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-primary"></div>
                    Uploading...
                  </>
                ) : (
                  <>
                    <Upload className="h-4 w-4" />
                    Choose File
                  </>
                )}
              </Label>
              {value && !isUploading && (
                <div className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-green-500" />
                  <span className="text-sm text-green-500 truncate max-w-[120px]">
                    File uploaded
                  </span>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      handleInputChange(requirement.id, '');
                      // Reset the file input
                      const fileInput = document.getElementById(`file-${requirement.id}`) as HTMLInputElement;
                      if (fileInput) fileInput.value = '';
                    }}
                    title="Remove file"
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              )}
            </div>
            <p className="text-xs text-muted-foreground">
              Supported formats: PDF, DOC, DOCX, JPG, JPEG, PNG (Max 5MB)
            </p>
            {error && (
              <p className="text-xs text-destructive mt-1">{error}</p>
            )}
          </div>
        );

      default:
        return null;
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  // Show status-specific messages for different onboarding states
  if (userProfile?.onboarding_status === 'revision_requested') {
    return (
      <div className="max-w-2xl mx-auto mt-8">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertCircle className="h-5 w-5 text-yellow-600" />
              Additional Information Required
            </CardTitle>
            <CardDescription>
              Your application needs some additional information. Please review and resubmit.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Alert className="mb-6">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                Please complete the form below with the requested information and resubmit your application.
              </AlertDescription>
            </Alert>
            {/* Show the form for resubmission */}
            <form onSubmit={handleSubmit} className="space-y-6">
              {requirements
                .sort((a, b) => a.position - b.position)
                .map((requirement) => (
                <div key={requirement.id} className="space-y-2">
                  <div className="flex items-center gap-2">
                    <Label htmlFor={requirement.id} className="font-medium">
                      {requirement.label}
                    </Label>
                    {requirement.is_mandatory ? (
                      <Badge variant="destructive" className="text-xs">
                        Required
                      </Badge>
                    ) : (
                      <Badge variant="secondary" className="text-xs">
                        Optional
                      </Badge>
                    )}
                  </div>
                  
                  {requirement.description && (
                    <p className="text-sm text-muted-foreground">
                      {requirement.description}
                    </p>
                  )}
                  
                  {renderField(requirement)}
                  
                  {errors[requirement.id] && (
                    <Alert variant="destructive">
                      <AlertCircle className="h-4 w-4" />
                      <AlertDescription>{errors[requirement.id]}</AlertDescription>
                    </Alert>
                  )}
                </div>
              ))}
              
              <Button 
                type="submit" 
                className="w-full" 
                disabled={submitting || Object.values(uploading).some(Boolean)}
              >
                {submitting ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-primary-foreground mr-2"></div>
                    Resubmitting...
                  </>
                ) : (
                  'Resubmit Application'
                )}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (userProfile?.onboarding_status === 'rejected') {
    return (
      <div className="max-w-2xl mx-auto mt-8">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <X className="h-5 w-5 text-red-600" />
              Application Rejected
            </CardTitle>
            <CardDescription>
              Your application has been rejected. Please update the required details and resubmit.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Alert variant="destructive" className="mb-6">
              <X className="h-4 w-4" />
              <AlertDescription>
                Your onboarding application has been rejected. Please review the feedback below, update your information, and resubmit your application.
              </AlertDescription>
            </Alert>

            {/* Show progress indicator */}
            <div className="mb-6">
              <div className="flex justify-between text-sm text-muted-foreground mb-2">
                <span>Application Progress</span>
                <span>{Math.round((Object.keys(formData).length / Math.max(requirements.length, 1)) * 100)}%</span>
              </div>
              <Progress 
                value={Math.round((Object.keys(formData).length / Math.max(requirements.length, 1)) * 100)} 
                className="h-2"
              />
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              {requirements.map((requirement) => (
                <div key={requirement.id} className="space-y-2">
                  <div className="flex items-center gap-2">
                    <Label htmlFor={requirement.id} className="text-base font-medium">
                      {requirement.label}
                      {requirement.is_mandatory && (
                        <span className="text-red-500 ml-1">*</span>
                      )}
                    </Label>
                  </div>
                  
                  {requirement.description && (
                    <p className="text-sm text-muted-foreground">
                      {requirement.description}
                    </p>
                  )}
                  
                  {renderField(requirement)}
                  
                  {errors[requirement.id] && (
                    <Alert variant="destructive">
                      <AlertCircle className="h-4 w-4" />
                      <AlertDescription>{errors[requirement.id]}</AlertDescription>
                    </Alert>
                  )}
                </div>
              ))}
              
              <Button 
                type="submit" 
                className="w-full" 
                disabled={submitting || Object.values(uploading).some(Boolean)}
              >
                {submitting ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-primary-foreground mr-2"></div>
                    Resubmitting...
                  </>
                ) : (
                  'Resubmit Application'
                )}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (userProfile?.onboarding_status === 'submitted') {
    return (
      <div className="max-w-2xl mx-auto mt-8">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CheckCircle className="h-5 w-5 text-blue-600" />
              Application Under Review
            </CardTitle>
            <CardDescription>
              Your application has been submitted and is currently being reviewed by our team.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Alert>
              <CheckCircle className="h-4 w-4" />
              <AlertDescription>
                Thank you for submitting your onboarding information. Our team is reviewing your application and will get back to you shortly.
              </AlertDescription>
            </Alert>
            <div className="mt-6 text-center text-sm text-muted-foreground">
              <p>Expected review time: 1-2 business days</p>
              <p className="mt-2">You'll receive an email notification once the review is complete.</p>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  // For users with 'in_progress' status, show the form normally
  if (userProfile?.onboarding_status === 'in_progress') {
    // Continue to show the form below
  }

  if (requirements.length === 0) {
    return (
      <div className="max-w-2xl mx-auto p-6">
        <Card>
          <CardContent className="pt-6">
            <div className="text-center space-y-4">
              <CheckCircle className="h-12 w-12 text-blue-500 mx-auto" />
              <h2 className="text-xl font-semibold">Account Setup Complete</h2>
              <p className="text-muted-foreground">
                No additional information is required for your account type.
              </p>
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 text-sm">
                <p className="text-blue-800 font-medium">Awaiting Admin Approval</p>
                <p className="text-blue-700 mt-1">
                  Your account will be reviewed and approved by our team within 1-2 business days.
                  You'll receive an email notification once your account is activated.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  const completedFields = Object.keys(formData).filter(key => formData[key]).length;
  const totalFields = requirements.length;
  const progress = totalFields > 0 ? (completedFields / totalFields) * 100 : 0;

  return (
    <div className="max-w-2xl mx-auto p-6 space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileUp className="h-5 w-5" />
            Complete Your {userProfile?.role} Onboarding
          </CardTitle>
          <CardDescription>
            Please provide the required information to complete your account setup
          </CardDescription>
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span>Progress</span>
              <span>{Math.round(progress)}% complete</span>
            </div>
            <Progress value={progress} className="w-full" />
          </div>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            {requirements
              .sort((a, b) => a.position - b.position)
              .map((requirement) => (
              <div key={requirement.id} className="space-y-2">
                <div className="flex items-center gap-2">
                  <Label htmlFor={requirement.id} className="font-medium">
                    {requirement.label}
                  </Label>
                  {requirement.is_mandatory ? (
                    <Badge variant="destructive" className="text-xs">
                      Required
                    </Badge>
                  ) : (
                    <Badge variant="secondary" className="text-xs">
                      Optional
                    </Badge>
                  )}
                </div>
                
                {requirement.description && (
                  <p className="text-sm text-muted-foreground">
                    {requirement.description}
                  </p>
                )}
                
                {renderField(requirement)}
                
                {errors[requirement.id] && (
                  <Alert variant="destructive">
                    <AlertCircle className="h-4 w-4" />
                    <AlertDescription>{errors[requirement.id]}</AlertDescription>
                  </Alert>
                )}
              </div>
            ))}
            
            {/* Payment Details Section for Business Users */}
            {userProfile?.role && ['vendor', 'retailer', 'manufacturer'].includes(userProfile.role) && (
              <PaymentDetailsForm
                accountType={paymentAccountType}
                accountDetails={paymentAccountDetails}
                onAccountTypeChange={setPaymentAccountType}
                onAccountDetailsChange={setPaymentAccountDetails}
                role={userProfile.role}
              />
            )}
            
            <div className="pt-4">
              <Button 
                type="submit" 
                className="w-full" 
                disabled={submitting || Object.values(uploading).some(Boolean)}
              >
                {submitting ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-primary-foreground mr-2"></div>
                    Submitting...
                  </>
                ) : (
                  'Submit Onboarding'
                )}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};