import { createFileRoute } from '@tanstack/react-router';
import ResetPassword from '@/pages/ResetPassword';

export const Route = createFileRoute('/reset-password')({
  head: () => ({
    meta: [
      { title: 'Reset Admin Password | Previse Mortgage' },
      { name: 'description', content: 'Securely reset your Previse Mortgage administrator password.' },
      { property: 'og:title', content: 'Reset Admin Password | Previse Mortgage' },
      { property: 'og:description', content: 'Securely reset your Previse Mortgage administrator password.' },
      { property: 'og:type', content: 'website' },
      { name: 'twitter:card', content: 'summary' },
      { name: 'robots', content: 'noindex, nofollow' },
    ],
    links: [{ rel: 'canonical', href: 'https://previsemortgage.com/reset-password' }],
  }),
  component: ResetPassword,
});