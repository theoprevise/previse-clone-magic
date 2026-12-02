import { formatUSPhoneInput, normalizeUSPhone, US_PHONE_ERROR } from '@/lib/us-phone';
import SmsConsentCheckbox, { smsConsentFields } from '@/components/SmsConsentCheckbox';
import { useState, useEffect, useId } from "react";
import PhoneFieldNote from "@/components/PhoneFieldNote";
import { Link } from "@/lib/router-compat";
import { X, CheckCircle, Sparkles, Heart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import lighthouseIcon from "@/assets/lighthouse-icon.png";

const POPUP_DELAY_MS = 15000;
const STORAGE_KEY = "lead_popup_dismissed";

const LeadCapturePopup = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [smsConsent, setSmsConsent] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showThankYou, setShowThankYou] = useState(false);
  const [step, setStep] = useState<'form' | 'otp'>('form');
  const { toast } = useToast();
  const phoneNoteId = useId();

  const [formData, setFormData] = useState({
    first_name: "",
    last_name: "",
    email: "",
    phone: "",
  });

  useEffect(() => {
    const dismissed = localStorage.getItem(STORAGE_KEY);
    if (dismissed) return;
    const timer = setTimeout(() => setIsOpen(true), POPUP_DELAY_MS);
    return () => clearTimeout(timer);
  }, []);

  const handleClose = () => {
    setIsOpen(false);
    setShowThankYou(false);
    setStep('form');
    localStorage.setItem(STORAGE_KEY, "true");
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.name === 'phone' ? formatUSPhoneInput(e.target.value) : e.target.value }));
  };

  const handleFormNext = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.first_name || !formData.last_name || !formData.email || !formData.phone) {
      toast({
        title: "Required Fields",
        description: "Please fill in all fields.",
        variant: "destructive",
      });
      return;
    }
    if (!normalizeUSPhone(formData.phone)) {
      toast({ title: "Invalid Phone", description: US_PHONE_ERROR, variant: "destructive" });
      return;
    }
    void handlePhoneVerified();
  };

  const handlePhoneVerified = async () => {
    setIsSubmitting(true);
    try {
      const leadData = {
        first_name: formData.first_name.trim(),
        last_name: formData.last_name.trim(),
        email: formData.email.trim(),
        phone: normalizeUSPhone(formData.phone) ?? formData.phone.trim(),
        source: "timed_lead_capture_popup",
        campaign_type: "website_popup_offer",
        event_name: "Timed popup displayed after page load",
        ...smsConsentFields(smsConsent),
      };
      const { error } = await supabase.functions.invoke('send-to-zapier', { body: leadData });
      if (error) throw error;
      setShowThankYou(true);
    } catch (error) {
      console.error("Error submitting lead:", error);
      toast({ title: "Error", description: "Something went wrong. Please try again.", variant: "destructive" });
      setStep('form');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  // Thank You State
  if (showThankYou) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
        <div className="relative w-full max-w-sm bg-background rounded-xl shadow-2xl border border-border overflow-hidden animate-scale-in">
          <div className="absolute inset-0 overflow-hidden">
            <div className="absolute top-0 left-1/4 w-20 h-20 bg-primary/10 rounded-full blur-xl animate-pulse" />
            <div className="absolute bottom-0 right-1/4 w-16 h-16 bg-accent/20 rounded-full blur-lg animate-bounce" style={{ animationDuration: '3s' }} />
          </div>
          <button onClick={handleClose} className="absolute top-3 right-3 z-10 text-muted-foreground hover:text-foreground transition-colors" aria-label="Close popup">
            <X className="h-5 w-5" />
          </button>
          <div className="relative z-10 p-6 text-center">
            <div className="mb-4 animate-bounce" style={{ animationDuration: '2s' }}>
              <div className="inline-flex items-center justify-center w-16 h-16 bg-green-100 rounded-full border-2 border-green-300">
                <CheckCircle className="w-8 h-8 text-green-500 animate-pulse" />
              </div>
            </div>
            <div className="absolute top-8 left-8 animate-pulse" style={{ animationDelay: '0.5s' }}>
              <Sparkles className="w-5 h-5 text-accent" />
            </div>
            <div className="absolute top-12 right-10 animate-pulse" style={{ animationDelay: '1s' }}>
              <Sparkles className="w-4 h-4 text-primary" />
            </div>
            <h2 className="text-2xl font-bold text-foreground mb-2">Thank You, {formData.first_name}!</h2>
            <p className="text-muted-foreground text-sm mb-4">We've received your request and a mortgage specialist will contact you within 24 hours.</p>
            <div className="flex items-center justify-center gap-2 mb-4">
              <div className="h-px w-12 bg-gradient-to-r from-transparent to-border" />
              <Heart className="w-4 h-4 text-primary animate-pulse" />
              <div className="h-px w-12 bg-gradient-to-l from-transparent to-border" />
            </div>
            <Button onClick={handleClose} className="w-full">Close</Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <div className="relative w-full max-w-sm bg-background rounded-xl shadow-2xl border border-border overflow-hidden animate-fade-in">
        {/* Header */}
        <div className="bg-primary px-4 py-3 text-primary-foreground flex items-center gap-3">
          <img src={lighthouseIcon} alt="Lighthouse icon" className="h-10 w-10 object-contain" />
          <div>
            <h2 className="text-lg font-bold">
              Let us help you
            </h2>
            <p className="text-xs opacity-90">
              Find the perfect mortgage solution.
            </p>
          </div>
          <button onClick={handleClose} className="absolute top-2 right-2 text-primary-foreground/80 hover:text-primary-foreground transition-colors" aria-label="Close popup">
            <X className="h-5 w-5" />
          </button>
        </div>

          <form onSubmit={handleFormNext} className="p-4 space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label htmlFor="first_name" className="text-sm">First Name *</Label>
                <Input id="first_name" name="first_name" value={formData.first_name} onChange={handleChange} placeholder="John" required className="h-9" />
              </div>
              <div className="space-y-1">
                <Label htmlFor="last_name" className="text-sm">Last Name *</Label>
                <Input id="last_name" name="last_name" value={formData.last_name} onChange={handleChange} placeholder="Doe" required className="h-9" />
              </div>
            </div>
            <div className="space-y-1">
              <Label htmlFor="email" className="text-sm">Email *</Label>
              <Input id="email" name="email" type="email" value={formData.email} onChange={handleChange} placeholder="john@example.com" required className="h-9" />
            </div>
            <div className="space-y-1">
              <Label htmlFor="phone" className="text-sm">Phone Number *</Label>
              <Input id="phone" name="phone" type="tel" value={formData.phone} onChange={handleChange} placeholder="(717) 555-0123" inputMode="tel" autoComplete="tel-national" maxLength={20} required aria-describedby={phoneNoteId} className="h-10" />
              <PhoneFieldNote id={phoneNoteId} />
            </div>
            <SmsConsentCheckbox checked={smsConsent} onChange={setSmsConsent} />
            <p className="text-xs text-muted-foreground leading-relaxed">
              By submitting, you consent to be contacted by Previse Mortgage LLC via phone or email. View our <Link to="/privacy-policy" className="text-primary underline hover:text-primary/80">Privacy Policy</Link> and <Link to="/terms-of-service" className="text-primary underline hover:text-primary/80">Terms of Service</Link>.
            </p>
            <Button type="submit" className="w-full">
              Submit
            </Button>
        </form>
      </div>
    </div>
  );
};

export default LeadCapturePopup;
