import { formatUSPhoneInput, normalizeUSPhone, US_PHONE_ERROR } from '@/lib/us-phone';
import SmsConsentCheckbox, { smsConsentFields } from '@/components/SmsConsentCheckbox';
import { useState, useId } from 'react';
import PhoneFieldNote from '@/components/PhoneFieldNote';
import { Link } from '@/lib/router-compat';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Loader2 } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { trackLead } from '@/lib/tracking';
import { getUtmParams } from '@/lib/utm';
import { useToast } from '@/hooks/use-toast';

const ContactSection = () => {
  const { toast } = useToast();
  const phoneNoteId = useId();
  const [step, setStep] = useState<'form' | 'done'>('form');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [smsConsent, setSmsConsent] = useState(false);
  const [formData, setFormData] = useState({ name: '', email: '', phone: '', message: '' });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.name === 'phone' ? formatUSPhoneInput(e.target.value) : e.target.value }));
    if (errors[e.target.name]) setErrors(prev => ({ ...prev, [e.target.name]: '' }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const newErrors: Record<string, string> = {};
    if (!formData.name.trim()) newErrors['name'] = 'Name is required';
    if (!formData.email.trim()) newErrors['email'] = 'Email is required';
    if (!normalizeUSPhone(formData.phone)) newErrors['phone'] = US_PHONE_ERROR;
    if (Object.keys(newErrors).length > 0) { setErrors(newErrors); return; }

    setIsSubmitting(true);
    try {
      const utm = getUtmParams();
      const nameParts = formData.name.trim().split(' ');
      const firstName = nameParts[0] || formData.name;
      const lastName = nameParts.slice(1).join(' ') || '';
      const { error } = await supabase.functions.invoke('send-to-zapier', {
        body: {
          first_name: firstName,
          last_name: lastName,
          email: formData.email,
          phone: normalizeUSPhone(formData.phone) ?? formData.phone,
          source: 'contact_section_form',
          campaign_type: 'contact_page',
          event_name: 'Contact Form Submission',
          notes: formData.message || null,
          utm_source: utm.utm_source || null,
          utm_medium: utm.utm_medium || null,
          utm_campaign: utm.utm_campaign || null,
          ...smsConsentFields(smsConsent),
        },
      });
      if (error) throw error;
      await trackLead(
        { email: formData.email, phone: formData.phone, first_name: firstName, last_name: lastName },
        { form: 'contact_section_form', ...utm }
      );
      setStep('done');
      toast({ title: "Message sent!", description: "We'll be in touch within 24 hours." });
    } catch (err) {
      console.error('Contact form error:', err);
      toast({ title: "Something went wrong", description: "Please try again or call us directly.", variant: "destructive" });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section id="contact" className="py-20 bg-primary">
      <div className="container mx-auto px-4">
        <div className="max-w-4xl mx-auto">
          <h2 className="font-serif text-4xl lg:text-5xl font-bold text-white mb-4">Contact Us</h2>
          <div className="w-24 h-0.5 bg-accent mb-16"></div>

          <div className="grid lg:grid-cols-2 gap-16">
            {/* Contact Form */}
            <div>
              {step === 'done' ? (
                <div className="text-center py-12 space-y-4">
                  <div className="w-16 h-16 bg-green-500/20 rounded-full flex items-center justify-center mx-auto">
                    <svg className="w-8 h-8 text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                  <h3 className="text-2xl font-bold text-white">Message Sent!</h3>
                  <p className="text-white/70">We'll be in touch within 24 hours.</p>
                  <button onClick={() => { setStep('form'); setFormData({ name: '', email: '', phone: '', message: '' }); }} className="text-accent underline text-sm">Send another message</button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-6">
                  <div>
                    <input
                      name="name"
                      type="text"
                      placeholder="Name*"
                      value={formData.name}
                      onChange={handleChange}
                      required
                      className={`w-full p-4 bg-transparent border-2 rounded-lg text-white placeholder-white/60 focus:border-accent focus:outline-hidden ${errors['name'] ? 'border-red-400' : 'border-border'}`}
                    />
                    {errors['name'] && <p className="text-red-400 text-xs mt-1">{errors['name']}</p>}
                  </div>
                  <div>
                    <input
                      name="email"
                      type="email"
                      placeholder="Email*"
                      value={formData.email}
                      onChange={handleChange}
                      required
                      className={`w-full p-4 bg-transparent border-2 rounded-lg text-white placeholder-white/60 focus:border-accent focus:outline-hidden ${errors['email'] ? 'border-red-400' : 'border-border'}`}
                    />
                    {errors['email'] && <p className="text-red-400 text-xs mt-1">{errors['email']}</p>}
                  </div>
                  <div>
                    <input
                      name="phone"
                      type="tel"
                      placeholder="US Phone*"
                      inputMode="tel"
                      autoComplete="tel-national"
                      maxLength={20}
                      aria-describedby={phoneNoteId}
                      value={formData.phone}
                      onChange={handleChange}
                      required
                      className={`w-full p-4 text-base bg-transparent border-2 rounded-lg text-white placeholder-white/60 focus:border-accent focus:outline-hidden ${errors['phone'] ? 'border-red-400' : 'border-border'}`}
                    />
                    {errors['phone'] && <p className="text-red-400 text-xs mt-1">{errors['phone']}</p>}
                    <PhoneFieldNote id={phoneNoteId} className="text-white/80" />
                  </div>
                  <div>
                    <textarea
                      name="message"
                      rows={5}
                      placeholder="Message"
                      value={formData.message}
                      onChange={handleChange}
                      className="w-full p-4 bg-transparent border-2 border-border rounded-lg text-white placeholder-white/60 focus:border-accent focus:outline-hidden resize-none"
                    />
                  </div>
                  <SmsConsentCheckbox checked={smsConsent} onChange={setSmsConsent} className="[&_label]:text-white/80" />
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full bg-white text-primary py-4 rounded-full font-semibold text-lg hover:bg-white/90 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
                  >
                    {isSubmitting ? <><Loader2 className="h-5 w-5 animate-spin" /> Sending...</> : 'Submit'}
                  </button>
                </form>
              )}
            </div>

            {/* Contact Information */}
            <div className="space-y-8">
              <div>
                <h3 className="text-2xl font-bold text-accent mb-2">+1 (717)-819-5196</h3>
                <p className="text-white/80">
                  <a href="mailto:team@previsemortgage.com" className="hover:text-accent transition-colors">team@previsemortgage.com</a>
                </p>
                <p className="text-white/80 mt-4">Spring Grove, PA 17362</p>
              </div>
              <div>
                <h4 className="text-xl font-bold text-white mb-4">Hours</h4>
                <div className="space-y-2 text-white/80">
                  {[['Mon','09:00 am – 05:00 pm'],['Tue','09:00 am – 05:00 pm'],['Wed','09:00 am – 05:00 pm'],['Thu','09:00 am – 05:00 pm'],['Fri','09:00 am – 05:00 pm']].map(([day, hours]) => (
                    <div key={day} className="flex justify-between"><span>{day}</span><span>{hours}</span></div>
                  ))}
                  <div className="flex justify-between"><span>Sat</span><span className="text-red-400">Closed</span></div>
                  <div className="flex justify-between"><span>Sun</span><span className="text-red-400">Closed</span></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ContactSection;
