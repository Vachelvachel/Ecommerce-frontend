import React, { useState } from 'react';
import {Container, Paper, Box, TextField, Button, Typography, Link } from '@mui/material';
const API_BASE = 'http://localhost:8080';

export default function Auth() {
  const [mode, setMode] = useState('login'); // 'login' or 'register'
  const [form, setForm] = useState(
  mode === 'login' ? { userName: '', password: '' } : { userName: '', email: '', password: '' }
);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async () => {
    setError('');
    try {
      // Validate
      if (!form.userName || !form.password || (mode === 'register' && !form.email)) {
        throw new Error('Please fill in all required fields');
      }
      const url = mode === 'login' ? `${API_BASE}/user/login` : `${API_BASE}/user/register`;
      const payload = mode === 'login'
        ? { userName: form.userName, password: form.password }
        : { userName: form.userName, email: form.email, password: form.password };

      const resp = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (!resp.ok) {
        const msg = await resp.text();
        throw new Error(msg || resp.statusText);
      }

      if (mode === 'login') {
        const token = await resp.text();
        localStorage.setItem('token', token);
        // Redirect to products page
        window.location.href = '/products';
      } else {
        // After register, switch to login
        setMode('login');
        setForm({ userName: form.userName, email: '', password: '' });
      }
    } catch (e) {
      setError(e.message);
    }
  };

  return (
    <Container maxWidth="xs">
      <Paper sx={{ p: 3, mt: 5 }}>
        <Typography variant="h5" align="center">
          {mode === 'login' ? 'Login' : 'Register'}
        </Typography>

        <Box component="form" sx={{ mt: 2, display: 'flex', flexDirection: 'column', gap: 2 }} noValidate>
          <TextField
            name="userName"
            label="Username"
            value={form.userName}
            onChange={handleChange}
            fullWidth
          />

          {mode === 'register' && (
            <TextField
              name="email"
              label="Email"
              type="email"
              value={form.email}
              onChange={handleChange}
              fullWidth
            />
          )}

          <TextField
            name="password"
            label="Password"
            type="password"
            value={form.password}
            onChange={handleChange}
            fullWidth
          />

          {error && (
            <Typography color="error" variant="body2">
              {error}
            </Typography>
          )}

          <Button variant="contained" onClick={handleSubmit} fullWidth>
            {mode === 'login' ? 'Sign In' : 'Register'}
          </Button>
        </Box>

        <Box sx={{ mt: 2, textAlign: 'center' }}>
          {mode === 'login' ? (
            <Typography variant="body2">
              Don't have an account?{' '}
              <Link component="button" onClick={() => { setMode('register'); setError(''); }}>
                Register
              </Link>
            </Typography>
          ) : (
            <Typography variant="body2">
              Already have an account?{' '}
              <Link component="button" onClick={() => { setMode('login'); setError(''); }}>
                Login
              </Link>
            </Typography>
          )}
        </Box>
      </Paper>
    </Container>
  );
}

