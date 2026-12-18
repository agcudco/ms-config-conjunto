import { Metadata } from 'next';
import Layout from '../../layout/layout';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';

interface AppLayoutProps {
    children: React.ReactNode;
}

export const metadata: Metadata = {
    title: 'Los Arupos | Gestión de conjuntos',
    description: 'Administración de usuarios y del conjunto residencial Los Arupos.',
    robots: { index: false, follow: false },
    viewport: { initialScale: 1, width: 'device-width' },
    openGraph: {
        type: 'website',
        title: 'Los Arupos',
        description: 'The ultimate collection of design-agnostic, flexible and accessible React UI Components.',
        ttl: 604800
    },
    icons: {
        icon: '/layout/images/primefaces.svg'
    }
};

export default async function AppLayout({ children }: AppLayoutProps) {
    const token = cookies().get('access_token')?.value;
    if (!token) redirect('/auth/login');
    const response = await fetch(`${process.env.USERS_API_URL || 'http://localhost:3001/api/v1'}/auth/me`, { headers: { Authorization: `Bearer ${token}` }, cache: 'no-store' });
    if (!response.ok) redirect('/auth/login');
    return <Layout>{children}</Layout>;
}
