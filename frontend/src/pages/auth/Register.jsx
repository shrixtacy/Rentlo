import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { User, Mail, Phone, Lock, Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useApi } from '../../hooks/useApi';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import GradientBars from '../../components/ui/gradient-bars-background';

function getPasswordStrength(password) {
  if (!password) return { label: '', color: '', width: '0%' };
  let score = 0;
  if (password.length >= 8) score++;
  if (password.length >= 12) score++;
  if (/[A-Z]/.test(password)) score++;
  if (/[0-9]/.test(password)) score++;
  if (/[^A-Za-z0-9]/.test(password)) score++;

  if (score <= 1) return { label: 'Weak', color: 'bg-error', width: '33%' };
  if (score <= 3) return { label: 'Medium', color: 'bg-yellow-400', width: '66%' };
  return { label: 'Strong', color: 'bg-primary', width: '100%' };
}

export default function Register() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const { loading, post } = useApi();

  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '', confirmPassword: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [errors, setErrors] = useState({});

  const strength = getPasswordStrength(form.password);

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: '' }));
  };

  const validate = () => {
    const errs = {};
    if (!form.name.trim()) errs.name = 'Name is required';
    if (!form.email.trim()) errs.email = 'Email is required';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) errs.email = 'Invalid email';
    if (!form.phone.trim()) errs.phone = 'Phone is required';
    if (!form.password) errs.password = 'Password is required';
    else if (form.password.length < 6) errs.password = 'Password must be at least 6 characters';
    if (form.password !== form.confirmPassword) errs.confirmPassword = 'Passwords do not match';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    try {
      const res = await post('/auth/register', {
        name: form.name,
        email: form.email,
        phone: form.phone,
        password: form.password,
      });
      login(res.data.user, res.data.token);
      toast.success("Account created! Let's set up your profile.");
      navigate('/setup');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    }
  };

  const handleGoogleSignIn = () => {
    const clientId =
      import.meta.env.VITE_GOOGLE_CLIENT_ID ||
      '79056859514-sj5qtll8e5emue65fif2n14g58ehriu4.apps.googleusercontent.com';
    if (!window.google?.accounts?.oauth2) {
      toast.error('Google Sign-In is still loading, please try again.');
      return;
    }
    const tokenClient = window.google.accounts.oauth2.initTokenClient({
      client_id: clientId,
      scope: 'openid email profile',
      error_callback: (err) => {
        toast.error(err?.message || 'Google sign-in popup was blocked or cancelled.');
      },
      callback: async (tokenResponse) => {
        if (!tokenResponse?.access_token) {
          toast.error('Google sign-in was cancelled.');
          return;
        }
        try {
          const res = await post('/auth/google', { accessToken: tokenResponse.access_token });
          login(res.data.user, res.data.token);
          toast.success('Signed in with Google!');
          navigate('/');
        } catch (err) {
          toast.error(err.response?.data?.message || err.message || 'Google sign-in failed');
        }
      },
    });
    tokenClient.requestAccessToken();
  };

  return (
    <div className="relative min-h-screen flex items-center justify-center bg-background px-4 py-8 overflow-hidden">
      <GradientBars
        numBars={15}
        gradientFrom="rgba(219, 250, 82, 0.88)"
        gradientTo="transparent"
        animationDuration={2.4}
        className="fixed bottom-0 inset-x-0 h-[58vh] z-0"
      />
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="relative z-10 w-full max-w-sm"
      >
        {/* Logo */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-extrabold text-dark tracking-tight">
            Rentlo<span className="text-primary">.</span>
          </h1>
          <p className="text-muted text-sm mt-2">Create your account</p>
        </div>

        <div className="auth-card bg-white rounded-3xl shadow-sm border border-gray-100 p-8">
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <Input
              label="Full Name"
              type="text"
              placeholder="John Doe"
              value={form.name}
              onChange={handleChange('name')}
              icon={<User size={16} />}
              error={errors.name}
            />
            <Input
              label="Email"
              type="email"
              placeholder="you@example.com"
              value={form.email}
              onChange={handleChange('email')}
              icon={<Mail size={16} />}
              error={errors.email}
            />
            <Input
              label="Phone"
              type="tel"
              placeholder="+91 98765 43210"
              value={form.phone}
              onChange={handleChange('phone')}
              icon={<Phone size={16} />}
              error={errors.phone}
            />

            {/* Password field */}
            <div className="flex flex-col gap-1">
              <label className="text-sm font-medium text-dark">Password</label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted">
                  <Lock size={16} />
                </span>
                <input
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Create a password"
                  value={form.password}
                  onChange={handleChange('password')}
                  className={`rounded-2xl border focus:ring-2 focus:ring-primary/20 outline-none w-full pl-10 pr-10 py-3 bg-white text-dark placeholder:text-muted transition-all ${
                    errors.password ? 'border-error focus:border-error' : 'border-gray-200 focus:border-primary'
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-dark transition-colors"
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              {errors.password && <p className="text-xs text-error mt-0.5">{errors.password}</p>}

              {/* Strength indicator */}
              {form.password && (
                <div className="mt-1.5">
                  <div className="h-1.5 bg-gray-200 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${strength.color}`}
                      style={{ width: strength.width }}
                    />
                  </div>
                  <p className="text-xs text-muted mt-1">{strength.label}</p>
                </div>
              )}
            </div>

            {/* Confirm password */}
            <div className="flex flex-col gap-1">
              <label className="text-sm font-medium text-dark">Confirm Password</label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted">
                  <Lock size={16} />
                </span>
                <input
                  type={showConfirm ? 'text' : 'password'}
                  placeholder="Repeat your password"
                  value={form.confirmPassword}
                  onChange={handleChange('confirmPassword')}
                  className={`rounded-2xl border focus:ring-2 focus:ring-primary/20 outline-none w-full pl-10 pr-10 py-3 bg-white text-dark placeholder:text-muted transition-all ${
                    errors.confirmPassword ? 'border-error focus:border-error' : 'border-gray-200 focus:border-primary'
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowConfirm(!showConfirm)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-dark transition-colors"
                >
                  {showConfirm ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              {errors.confirmPassword && <p className="text-xs text-error mt-0.5">{errors.confirmPassword}</p>}
            </div>

            <Button type="submit" variant="primary" size="lg" loading={loading} className="w-full mt-2">
              Create Account
            </Button>
          </form>

          <button
            type="button"
            onClick={handleGoogleSignIn}
            className="auth-google-btn mt-4 w-full flex items-center justify-center gap-2 rounded-full bg-white border border-gray-200 py-3 text-sm font-bold text-[#111311] hover:bg-gray-50 cursor-pointer"
          >
            <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" alt="Google" className="h-4 w-4" />
            Continue with Google
          </button>

          <p className="text-center text-sm text-muted mt-4">
            Already have an account?{' '}
            <Link to="/login" className="text-dark font-semibold hover:text-primary transition-colors">
              Sign in
            </Link>
          </p>
        </div>
      </motion.div>
    </div>
  );
}
