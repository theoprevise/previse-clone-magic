import { useState, useEffect } from "react";
import { useNavigate } from "@/lib/router-compat";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import SEOHead from "@/components/SEOHead";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { useAuth } from "@/hooks/useAuth";
import { Lock, Shield } from "lucide-react";
import { supabase } from '@/integrations/supabase/client';

const AdminLogin = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [recovery, setRecovery] = useState(false);
  const [notice, setNotice] = useState('');
  const { signIn, user, isAdmin } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    // Redirect if already authenticated as admin
    if (user && isAdmin) {
      navigate("/admin");
    }
  }, [user, isAdmin, navigate]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    if (recovery) {
      try {
        const { error: resetError } = await supabase.auth.resetPasswordForEmail(email.trim(), {
          redirectTo: `${window.location.origin}/reset-password`,
        });
        if (resetError) setError(resetError.message);
        else setNotice('If this email has an account, a password reset link has been sent. Check your inbox and spam folder.');
      } catch {
        setError('Unable to send a reset link. Please try again.');
      } finally {
        setLoading(false);
      }
      return;
    }

    const { error } = await signIn(email, password);
    
    if (error) {
      setError(error.message);
    }
    
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-sidebar text-sidebar-foreground flex items-center justify-center p-4">
      <SEOHead title="Admin Login | Previse Mortgage" noIndex={true} />
      <Card className="w-full max-w-md bg-sidebar text-sidebar-foreground border-sidebar-border">
        <CardHeader className="space-y-1 text-center">
          <div className="flex justify-center mb-4">
            <div className="bg-primary/10 p-3 rounded-full">
              <Shield className="h-8 w-8 text-primary" />
            </div>
          </div>
          <h1 className="text-2xl font-bold">Admin Login</h1>
          <CardDescription className="text-sidebar-foreground">
            Enter your admin credentials to access the dashboard
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleLogin} className="space-y-4">
            {notice && <p role="status" className="text-sm">{notice}</p>}
            {error && (
              <Alert variant="destructive">
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}
            
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="admin@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="bg-sidebar text-sidebar-foreground border-sidebar-border"
                required
              />
            </div>
            
            {!recovery && <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="bg-sidebar text-sidebar-foreground border-sidebar-border"
                required
              />
            </div>}
            
            <Button 
              type="submit" 
              className="w-full bg-sidebar-primary text-sidebar-primary-foreground" 
              disabled={loading}
            >
              {loading ? (
                <>
                  <Lock className="mr-2 h-4 w-4 animate-spin" />
                  Signing in...
                </>
              ) : (
                <>
                  <Lock className="mr-2 h-4 w-4" />
                  {recovery ? 'Send Password Reset Link' : 'Sign In'}
                </>
              )}
            </Button>
            <Button type="button" variant="link" className="w-full text-sidebar-foreground" disabled={loading} onClick={() => { setRecovery(!recovery); setError(''); setNotice(''); }}>
              {recovery ? 'Back to Sign In' : 'Forgot Password?'}
            </Button>
          </form>
          
          <div className="mt-6 text-center">
            <Button 
              variant="link" 
              onClick={() => navigate("/")}
              className="text-sm text-muted-foreground"
            >
              Back to Home
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default AdminLogin;