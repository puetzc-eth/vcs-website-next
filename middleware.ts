import createMiddleware from 'next-intl/middleware';
import { routing } from './i18n/routing';

export default createMiddleware(routing);

export const config = {
  // Match only locale routes, exclude auth and api
  matcher: ['/', '/(de|en)/:path*', '/((?!api|auth|_next|_vercel|.*\\..*).*)']
};
