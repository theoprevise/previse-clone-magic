import { formatUSPhoneInput, normalizeUSPhone, US_PHONE_ERROR } from '@/lib/us-phone';
import SmsConsentCheckbox, { smsConsentFields } from '@/components/SmsConsentCheckbox';
import { useState, useId } from 'react';
import PhoneFieldNote from '@/components/PhoneFieldNote';
import { useNavigate, Link } from '@/lib/router-compat';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { trackLead } from '@/lib/tracking';
import { getUtmParams } from '@/lib/utm';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Loader2, Send, CheckCircle2 } from 'lucide-react';

const HeroLeadForm = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const phoneNoteId = useId();
  const [step, setStep] = useState<'form' | 'otp' | 'submitting'>('form');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [smsConsent, setSmsConsent] = useState(false);
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    phone: '',
    email: '',
    helpType: '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: name === 'phone' ? formatUSPhoneInput(value) : value }));
    if (errors[name]) setErrors(prev => ({ ...prev, [name]: '' }));
  };

  const handleFormNext = (e: React.FormEvent) => {
    e.preventDefault();
    const newErrors: Record<string, string> = {};
    if (!formData.firstName.trim()) newErrors['firstName'] = 'First name is required';
    if (!formData.email.trim()) newErrors['email'] = 'Email is required';
    if (!normalizeUSPhone(formData.phone)) {
      newErrors['phone'] = US_PHONE_ERROR;
    }
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }
    void handlePhoneVerified();
  };

  const handlePhoneVerified = async () => {
    setStep('submitting');
    setIsSubmitting(true);
    try {
      const utm = getUtmParams();
      const leadData = {
        first_name: formData.firstName,
        last_name: formData.lastName,
        email: formData.email,
        phone: normalizeUSPhone(formData.phone) ?? formData.phone,
        campaign_type: 'homepage_hero_form',
        event_name: `Interest: ${formData.helpType || 'General Inquiry'}`,
        source: 'homepage_hero_contact_form',
        utm_source: utm.utm_source || null,
        utm_medium: utm.utm_medium || null,
        utm_campaign: utm.utm_campaign || null,
        ...smsConsentFields(smsConsent),
      };
      const { error } = await supabase.functions.invoke('send-to-zapier', { body: leadData });
      if (error) throw error;
      await trackLead(
        { email: formData.email, phone: formData.phone, first_name: formData.firstName, last_name: formData.lastName },
        { form: 'homepage_hero_form', interest: formData.helpType || 'general', ...utm }
      );
      toast({ title: "Thank you!", description: "We'll be in touch shortly." });
      setFormData({ firstName: '', lastName: '', phone: '', email: '', helpType: '' });
      setStep('form');
      navigate('/thank-you');
    } catch (error) {
      console.error('Error submitting form:', error);
      toast({ title: "Something went wrong", description: "Please try again or call us directly.", variant: "destructive" });
      setStep('form');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (step === 'submitting') {
    return (
      <div className="bg-white/95 backdrop-blur-md rounded-2xl p-6 md:p-8 shadow-2xl border border-white/20 flex flex-col items-center justify-center py-12 space-y-3">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <p className="text-gray-600 text-sm">Submitting your information…</p>
      </div>
    );
  }


  return (
    <div className="bg-white/95 backdrop-blur-md rounded-2xl p-6 md:p-8 shadow-2xl border border-white/20">
      <h2 className="text-2xl font-bold text-primary mb-1 text-center">Get in Touch</h2>
      <p className="text-gray-600 text-center mb-6 text-sm">Fill out the form and we'll be in touch</p>
      
      <form onSubmit={handleFormNext} className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1">
            <Input
              name="firstName"
              placeholder="First Name*"
              value={formData.firstName}
              onChange={handleChange}
              className={`bg-gray-50 border-gray-200 text-gray-900 placeholder:text-gray-500 ${errors['firstName'] ? 'border-red-400' : ''}`}
            />
            {errors['firstName'] && <p className="text-xs text-red-500">{errors['firstName']}</p>}
          </div>
          <Input name="lastName" placeholder="Last Name" value={formData.lastName} onChange={handleChange} className="bg-gray-50 border-gray-200 text-gray-900 placeholder:text-gray-500" />
        </div>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="space-y-1">
            <Input
              name="phone"
              type="tel"
              placeholder="US Phone*"
              inputMode="tel"
              autoComplete="tel-national"
              maxLength={20}
              aria-describedby={phoneNoteId}
              value={formData.phone}
              onChange={handleChange}
              className={`h-11 bg-gray-50 border-gray-200 text-gray-900 placeholder:text-gray-500 ${errors['phone'] ? 'border-red-400' : ''}`}
            />
            {errors['phone'] && <p className="text-xs text-red-500">{errors['phone']}</p>}
            <PhoneFieldNote id={phoneNoteId} className="text-gray-500" />
          </div>
          <div className="space-y-1">
            <Input
              name="email"
              type="email"
              placeholder="Email*"
              value={formData.email}
              onChange={handleChange}
              className={`bg-gray-50 border-gray-200 text-gray-900 placeholder:text-gray-500 ${errors['email'] ? 'border-red-400' : ''}`}
            />
            {errors['email'] && <p className="text-xs text-red-500">{errors['email']}</p>}
          </div>
        </div>
        
        <Select value={formData.helpType} onValueChange={value => setFormData(prev => ({ ...prev, helpType: value }))}>
          <SelectTrigger aria-label="How can we help you?" className="bg-gray-50 border-gray-200 text-gray-900">
            <SelectValue placeholder="How can we help you?" />
          </SelectTrigger>
          <SelectContent className="bg-white border-gray-200 z-50">
            <SelectItem value="purchase" className="text-gray-900 hover:bg-gray-100 focus:bg-gray-100 focus:text-gray-900">Buying a Home</SelectItem>
            <SelectItem value="refinance" className="text-gray-900 hover:bg-gray-100 focus:bg-gray-100 focus:text-gray-900">Refinancing</SelectItem>
            <SelectItem value="first-time" className="text-gray-900 hover:bg-gray-100 focus:bg-gray-100 focus:text-gray-900">First-Time Buyer</SelectItem>
            <SelectItem value="investment" className="text-gray-900 hover:bg-gray-100 focus:bg-gray-100 focus:text-gray-900">Investment Property</SelectItem>
            <SelectItem value="other" className="text-gray-900 hover:bg-gray-100 focus:bg-gray-100 focus:text-gray-900">Other</SelectItem>
          </SelectContent>
        </Select>
        
        <SmsConsentCheckbox checked={smsConsent} onChange={setSmsConsent} />
        <p className="text-xs text-gray-500 leading-relaxed">
          By submitting this form, you consent to be contacted by Previse Mortgage LLC via phone or email regarding your inquiry. View our <Link to="/privacy-policy" className="text-primary underline hover:text-primary/80">Privacy Policy</Link> and <Link to="/terms-of-service" className="text-primary underline hover:text-primary/80">Terms of Service</Link>.
        </p>
        
        <Button type="submit" className="w-full bg-gradient-to-r from-accent to-accent-light hover:from-accent-light hover:to-accent text-primary font-bold py-6 text-lg rounded-xl shadow-lg hover:shadow-xl transition-all duration-300">
          Submit
        </Button>
      </form>
    </div>
  );
};
export default HeroLeadForm;
