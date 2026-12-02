import { useState } from 'react';
import { Link } from '@tanstack/react-router';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardHeader, CardContent } from '@/components/ui/card';

export default function ResetPassword() {
  const { session, loading } = useAuth();
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!session || saving) return;
    setError('');
    if (password !== confirm) {
      setError('Passwords do not match.');
      return;
    }
    setSaving(true);
    try {
      const { error: updateError } = await supabase.auth.updateUser({ password });
      if (updateError) setError(updateError.message);
      else setSaved(true);
    } catch {
      setError('Unable to save your password. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <main className="min-h-screen bg-sidebar text-sidebar-foreground flex items-center justify-center p-4">
      <Card className="w-full max-w-md bg-sidebar text-sidebar-foreground border-sidebar-border">
        <CardHeader><h1 className="text-2xl font-bold">Reset Admin Password</h1></CardHeader>
        <CardContent>
          {loading ? <p>Checking your reset link…</p> : saved ? (
            <div className="space-y-4"><p role="status">Your password has been updated.</p><Button asChild><Link to="/admin">Open Admin</Link></Button></div>
          ) : !session ? (
            <div className="space-y-4"><p role="alert">Open the password reset link from your email. If it has expired, request a new one.</p><Button asChild><Link to="/admin-login">Back to Sign In</Link></Button></div>
          ) : (
            <form onSubmit={submit} className="space-y-4">
              {error && <p role="alert" className="text-destructive">{error}</p>}
              <div className="space-y-2"><Label htmlFor="new-password">New Password</Label><Input id="new-password" type="password" autoComplete="new-password" required value={password} onChange={e => setPassword(e.target.value)} className="bg-sidebar text-sidebar-foreground" /></div>
              <div className="space-y-2"><Label htmlFor="confirm-password">Confirm Password</Label><Input id="confirm-password" type="password" autoComplete="new-password" required value={confirm} onChange={e => setConfirm(e.target.value)} className="bg-sidebar text-sidebar-foreground" /></div>
              <Button type="submit" disabled={saving} className="w-full bg-sidebar-primary text-sidebar-primary-foreground">{saving ? 'Saving…' : 'Save Password'}</Button>
            </form>
          )}
        </CardContent>
      </Card>
    </main>
  );
}