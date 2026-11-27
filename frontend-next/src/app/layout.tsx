import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { cookies } from 'next/headers';
import { ThemeProvider } from '../components/theme-switcher';
import { resolveTheme, themeCookie } from '../lib/themes';
import './themes.css';
import './styles.css';
import 'primeicons/primeicons.css';

export const metadata: Metadata = {
  title: 'Complexivo ISOJ',
  description: 'Frontend de los microservicios de Complexivo ISOJ',
};

export default async function RootLayout({ children }: { children: ReactNode }) {
  const theme = resolveTheme((await cookies()).get(themeCookie)?.value);
  return <html lang="es" data-theme={theme}>
    <body><ThemeProvider initialTheme={theme}>{children}</ThemeProvider></body>
  </html>;
}
