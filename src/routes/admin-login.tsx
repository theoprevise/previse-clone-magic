import { createFileRoute } from "@tanstack/react-router";
import AdminLogin from "@/pages/AdminLogin";

export const Route = createFileRoute("/admin-login")({
  head: () => ({
    meta: [
      { name: 'description', content: 'Sign in to your Previse Mortgage administrator account or request a password reset.' },
      { property: 'og:description', content: 'Sign in to your Previse Mortgage administrator account or request a password reset.' },
      { name: 'twitter:card', content: 'summary' },
      {
        "title": "Admin Login | Previse Mortgage"
      },
      {
        "property": "og:title",
        "content": "Admin Login | Previse Mortgage"
      },
      {
        "name": "twitter:title",
        "content": "Admin Login | Previse Mortgage"
      },
      {
        "property": "og:type",
        "content": "website"
      },
      {
        "property": "og:url",
        "content": "https://previsemortgage.com/admin-login"
      },
      {
        "name": "robots",
        "content": "noindex, nofollow"
      }
    ],
    links: [{"rel": "canonical", "href": "https://previsemortgage.com/admin-login"}],
  }),
  component: AdminLogin,
});
