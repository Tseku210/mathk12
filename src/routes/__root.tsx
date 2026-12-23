import { HeadContent, Outlet, Scripts, createRootRoute } from '@tanstack/react-router';
import pictures from '../cards/pictures.css?url';
import { lookScript } from '../ui/look';
import ui from '../ui/ui.css?url';

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: 'utf-8' },
      // On Android the keyboard makes the page shorter, so the buttons at the bottom stay in view.
      { name: 'viewport', content: 'width=device-width, initial-scale=1, viewport-fit=cover, interactive-widget=resizes-content' },
      { title: 'Math rules' },
      { name: 'description', content: 'See why a math rule works, use it, and remember it.' },
    ],
    links: [
      { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossOrigin: 'anonymous' },
      { rel: 'stylesheet', href: 'https://fonts.googleapis.com/css2?family=Figtree:wght@400;500;600&family=STIX+Two+Text:ital,wght@0,400;0,500;1,400;1,500&display=swap' },
      { rel: 'stylesheet', href: pictures },
      { rel: 'stylesheet', href: ui },
    ],
    scripts: [{ children: lookScript }],
  }),
  component: () => (
    // The script in the head can add the student's colors before React starts.
    <html lang="en" suppressHydrationWarning>
      <head><HeadContent /></head>
      <body><Outlet /><Scripts /></body>
    </html>
  ),
});
