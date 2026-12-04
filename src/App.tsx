import { QueryClientProvider } from '@tanstack/react-query';
import { RouterProvider } from 'react-router/dom';
import { Alert } from './components/ui/Alert';
import { AuthProvider } from './features/auth/AuthProvider';
import { PwaStatus } from './features/pwa/PwaStatus';
import { queryClient } from './lib/queryClient';
import { isSupabaseConfigured } from './lib/supabase';
import { router } from './routes/router';

export function App() {
  if (!isSupabaseConfigured) {
    return (
      <main className="mx-auto max-w-md p-6">
        <Alert tone="error">
          Configuration manquante : renseignez VITE_SUPABASE_URL et VITE_SUPABASE_PUBLISHABLE_KEY (voir .env.example),
          puis relancez l'application.
        </Alert>
      </main>
    );
  }
  return (
    <QueryClientProvider client={queryClient}>
      <PwaStatus />
      <AuthProvider>
        <RouterProvider router={router} />
      </AuthProvider>
    </QueryClientProvider>
  );
}
