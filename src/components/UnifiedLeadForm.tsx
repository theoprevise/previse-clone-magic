import { formatUSPhoneInput, normalizeUSPhone, US_PHONE_ERROR } from '@/lib/us-phone';
import React, { useState, useEffect, useId } from 'react';
import PhoneFieldNote from '@/components/PhoneFieldNote';
import { useSearchParams, useNavigate, Link } from '@/lib/router-compat';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { trackLead } from '@/lib/tracking';
import { Loader2, CheckCircle2 } from 'lucide-react';
import { z } from 'zod';
import { INVESTMENT_STATES } from '@/lib/service-areas';
import { dealSchema, DEAL_TRANSACTION_TYPES, DEAL_PROPERTY_TYPES, formatDealNotes, formatCurrencyInput, type DealFields } from '@/lib/investor-deal';

const leadSchema = z.object({
  first_name: z.string().trim().min(1, "First name is required").max(50, "First name too long"),
  last_name: z.string().trim().min(1, "Last name is required").max(50, "Last name too long"),
  email: z.string().trim().email("Invalid email address").max(100, "Email too long"),
  phone: z.string().trim().refine((v) => normalizeUSPhone(v) !== null, US_PHONE_ERROR),
  address: z.string().trim().max(200, "Address too long").optional(),
});

type CampaignType = 'open_house' | 'webinar' | 'educational_event' | 'youtube' | 'social_media' | 'popup' | 'fha_loans' | 'conventional_loans' | 'usda_loans' | 'va_loans' | 'paid_campaign' | 'prequal_calculator' | 'exit_intent' | 'homebuyer_guide' | string;

interface UnifiedLeadFormProps {
  campaignType: CampaignType;
  eventName?: string;
  showAddressField?: boolean;
  showAddress?: boolean;
  submitButtonText?: string;
  buttonText?: string;
  source?: string;
  successRedirectPath?: string;
  onSuccess?: () => void;
  className?: string;
  /** Show the investor deal-review fields (state, transaction, property, value, loan amount, rent). */
  investorDeal?: boolean;
}

export const UnifiedLeadForm: React.FC<UnifiedLeadFormProps> = ({
  campaignType,
  eventName,
  showAddressField = false,
  showAddress = false,
  submitButtonText = "Get Started",
  buttonText,
  source,
  successRedirectPath,
  onSuccess,
  className = "",
  investorDeal = false,
}) => {
  const effectiveShowAddress = showAddress || showAddressField;
  const effectiveButtonText = buttonText || submitButtonText;
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const phoneNoteId = useId();

  // Steps: 'form' -> 'otp' -> 'submitting'
  const [step, setStep] = useState<'form' | 'otp' | 'submitting'>('form');
  const [phoneVerified, setPhoneVerified] = useState(false);

  const [formData, setFormData] = useState({
    first_name: '',
    last_name: '',
    email: '',
    phone: '',
    address: '',
  });
  const [deal, setDeal] = useState<DealFields>({ state: '', transaction_type: '', property_type: '', estimated_value: '', loan_amount: '', monthly_rent: '' });
  const [consent, setConsent] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [utmParams, setUtmParams] = useState({
    utm_source: '',
    utm_medium: '',
    utm_campaign: '',
  });

  useEffect(() => {
    setUtmParams({
      utm_source: searchParams.get('utm_source') || '',
      utm_medium: searchParams.get('utm_medium') || '',
      utm_campaign: searchParams.get('utm_campaign') || '',
    });
  }, [searchParams]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: name === 'phone' ? formatUSPhoneInput(value) : value }));
    if (errors[name]) setErrors(prev => ({ ...prev, [name]: '' }));
    // Reset phone verification if phone changes
    if (name === 'phone') setPhoneVerified(false);
  };

  const handleFormNext = (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});

    try {
      leadSchema.parse(formData);
      if (investorDeal) dealSchema.parse(deal);
      // Valid — go to OTP step
      void handlePhoneVerified();
    } catch (error) {
      if (error instanceof z.ZodError) {
        const fieldErrors: Record<string, string> = {};
        error.errors.forEach(err => {
          if (err.path[0]) fieldErrors[err.path[0] as string] = err.message;
        });
        setErrors(fieldErrors);
      }
    }
  };

  const handlePhoneVerified = async () => {
    setPhoneVerified(true);
    setStep('submitting');
    await submitLead();
  };

  const submitLead = async () => {
    setIsSubmitting(true);
    try {
      const validatedData = leadSchema.parse(formData);

      const leadData = {
        first_name: validatedData.first_name,
        last_name: validatedData.last_name,
        email: validatedData.email,
        phone: normalizeUSPhone(validatedData.phone) ?? validatedData.phone,
        address: validatedData.address || null,
        campaign_type: campaignType,
        event_name: eventName || null,
        source: source || 'landing_page',
        utm_source: utmParams.utm_source || null,
        utm_medium: utmParams.utm_medium || null,
        utm_campaign: utmParams.utm_campaign || null,
        ...(investorDeal ? (() => {
          const d = dealSchema.parse(deal);
          return { state: d.state, notes: formatDealNotes(d), deal_details: d };
        })() : {}),
        sms_opt_in: consent,
        sms_consent_text: consent ? "Yes, text me updates about my inquiry. (Message & data rates may apply; reply STOP to opt out.)" : null,
        sms_consent_page: window.location.href,
      };

      const { data: fnData, error: fnError } = await supabase.functions.invoke('send-to-zapier', {
        body: leadData,
      });

      if (fnError) throw new Error(`Failed to submit: ${fnError.message}`);

      console.log('Lead submitted:', fnData);

      await trackLead(
        {
          email: validatedData.email,
          phone: validatedData.phone,
          first_name: validatedData.first_name,
          last_name: validatedData.last_name,
        },
        {
          form: campaignType || 'unified_lead_form',
          source: source || 'landing_page',
          utm_source: utmParams.utm_source || '',
          utm_medium: utmParams.utm_medium || '',
          utm_campaign: utmParams.utm_campaign || '',
        }
      );

      toast({
        title: "Success!",
        description: "Thank you! We'll be in touch soon.",
      });

      setFormData({ first_name: '', last_name: '', email: '', phone: '', address: '' });
      setConsent(false);
      setDeal({ state: '', transaction_type: '', property_type: '', estimated_value: '', loan_amount: '', monthly_rent: '' });
      setStep('form');
      setPhoneVerified(false);

      if (onSuccess) {
        onSuccess();
      } else if (successRedirectPath) {
        navigate(successRedirectPath);
      }
    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Something went wrong. Please try again.",
        variant: "destructive",
      });
      setStep('form');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (step === 'submitting') {
    return (
      <div className={`flex flex-col items-center justify-center py-8 space-y-3 ${className}`}>
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <p className="text-sm text-muted-foreground">Submitting your information…</p>
      </div>
    );
  }

  return (
    <form onSubmit={handleFormNext} className={`space-y-4 ${className}`}>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="first_name" className="text-foreground">First Name *</Label>
          <Input
            id="first_name"
            name="first_name"
            type="text"
            value={formData.first_name}
            onChange={handleChange}
            placeholder="John"
            className={`bg-background/50 border-border ${errors['first_name'] ? 'border-destructive' : ''}`}
          />
          {errors['first_name'] && <p className="text-sm text-destructive">{errors['first_name']}</p>}
        </div>
        <div className="space-y-2">
          <Label htmlFor="last_name" className="text-foreground">Last Name *</Label>
          <Input
            id="last_name"
            name="last_name"
            type="text"
            value={formData.last_name}
            onChange={handleChange}
            placeholder="Doe"
            className={`bg-background/50 border-border ${errors['last_name'] ? 'border-destructive' : ''}`}
          />
          {errors['last_name'] && <p className="text-sm text-destructive">{errors['last_name']}</p>}
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="email" className="text-foreground">Email *</Label>
        <Input
          id="email"
          name="email"
          type="email"
          value={formData.email}
          onChange={handleChange}
          placeholder="john.doe@example.com"
          className={`bg-background/50 border-border ${errors['email'] ? 'border-destructive' : ''}`}
        />
        {errors['email'] && <p className="text-sm text-destructive">{errors['email']}</p>}
      </div>

      <div className="space-y-2">
        <Label htmlFor="phone" className="text-foreground">Phone Number *</Label>
        <div className="relative">
          <Input
            id="phone"
            name="phone"
            type="tel"
            value={formData.phone}
            onChange={handleChange}
            placeholder="(717) 555-0123"
            inputMode="tel"
            autoComplete="tel-national"
            maxLength={20}
            aria-describedby={phoneNoteId}
            className={`h-11 bg-background/50 border-border ${errors['phone'] ? 'border-destructive' : ''} ${phoneVerified ? 'border-green-500 pr-8' : ''}`}
          />
          {phoneVerified && (
            <CheckCircle2 className="absolute right-2 top-1/2 -translate-y-1/2 h-4 w-4 text-green-500" />
          )}
        </div>
        {errors['phone'] && <p className="text-sm text-destructive">{errors['phone']}</p>}
        <PhoneFieldNote id={phoneNoteId} />
      </div>

      {effectiveShowAddress && (
        <div className="space-y-2">
          <Label htmlFor="address" className="text-foreground">Property Address</Label>
          <Input
            id="address"
            name="address"
            type="text"
            value={formData.address}
            onChange={handleChange}
            placeholder="123 Main St, City, State"
            className={`bg-background/50 border-border ${errors['address'] ? 'border-destructive' : ''}`}
          />
          {errors['address'] && <p className="text-sm text-destructive">{errors['address']}</p>}
        </div>
      )}

      {investorDeal && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {([
              ['state', 'Property State *', INVESTMENT_STATES],
              ['transaction_type', 'Transaction Type *', DEAL_TRANSACTION_TYPES],
              ['property_type', 'Property Type *', DEAL_PROPERTY_TYPES],
            ] as const).map(([key, label, opts]) => (
              <div key={key} className="space-y-2">
                <Label htmlFor={`deal_${key}`} className="text-foreground">{label}</Label>
                <select
                  id={`deal_${key}`}
                  value={deal[key]}
                  onChange={(e) => { setDeal(prev => ({ ...prev, [key]: e.target.value })); setErrors(prev => ({ ...prev, [key]: '' })); }}
                  className={`flex h-10 w-full rounded-md border bg-background/50 px-3 py-2 text-sm text-foreground ${errors[key] ? 'border-destructive' : 'border-border'}`}
                >
                  <option value="">Select…</option>
                  {opts.map((o) => <option key={o} value={o}>{o}</option>)}
                </select>
                {errors[key] && <p className="text-sm text-destructive">{errors[key]}</p>}
              </div>
            ))}
            {([
              ['estimated_value', 'Estimated Property Value / Purchase Price *', '400000'],
              ['loan_amount', 'Target Loan Amount * (min. $250,000)', '250000'],
              ['monthly_rent', 'Estimated Monthly Rent [Optional]', '3000'],
            ] as const).map(([key, label, ph]) => (
              <div key={key} className="space-y-2">
                <Label htmlFor={`deal_${key}`} className="text-foreground">{label}</Label>
                <Input
                  id={`deal_${key}`}
                  inputMode="numeric"
                  value={deal[key]}
                  onChange={(e) => { setDeal(prev => ({ ...prev, [key]: formatCurrencyInput(e.target.value) })); setErrors(prev => ({ ...prev, [key]: '' })); }}
                  placeholder={`$${Number(ph).toLocaleString('en-US')}`}
                  className={`bg-background/50 border-border ${errors[key] ? 'border-destructive' : ''}`}
                />
                {errors[key] && <p className="text-sm text-destructive">{errors[key]}</p>}
              </div>
            ))}
          </div>
          <p className="text-xs text-muted-foreground">Please don't include your SSN, date of birth or bank account details.</p>
        </div>
      )}

      <div className="flex items-start space-x-2">
        <Checkbox
          id="sms_opt_in"
          checked={consent}
          onCheckedChange={(checked) => setConsent(checked === true)}
          className="mt-0.5"
        />
        <Label htmlFor="sms_opt_in" className="text-xs font-normal text-muted-foreground leading-relaxed cursor-pointer">
          Yes, text me updates about my inquiry. (Message &amp; data rates may apply; reply STOP to opt out.)
        </Label>
      </div>

      <p className="text-xs text-muted-foreground leading-relaxed">
        By submitting this form, you consent to be contacted by Previse Mortgage LLC via phone, email, or other communication methods regarding your inquiry. View our <Link to="/privacy-policy" className="text-primary underline hover:text-primary/80">Privacy Policy</Link> and <Link to="/terms-of-service" className="text-primary underline hover:text-primary/80">Terms of Service</Link>.
      </p>

      <Button
        type="submit"
        className="w-full bg-accent hover:bg-accent/90 text-accent-foreground font-semibold py-3"
      >
        {effectiveButtonText}
      </Button>
      {investorDeal && (
        <Button asChild variant="outline" className="w-full border-white text-white bg-transparent hover:bg-white hover:text-primary-dark font-semibold py-3">
          <Link to="/schedule">Schedule an Investor Financing Call</Link>
        </Button>
      )}
    </form>
  );
};

export default UnifiedLeadForm;
