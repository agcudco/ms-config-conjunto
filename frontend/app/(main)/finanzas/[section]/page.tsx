import { cookies } from 'next/headers';
import { notFound, redirect } from 'next/navigation';
import FinanceAdmin from '@/components/finanzas/FinanceAdmin';
import { financeSections } from '@/lib/finance-navigation';

export default function FinanzasSectionPage({ params }: { params: { section: string } }) {
    if (!['ADMIN', 'GESTOR_CONJUNTO'].includes(cookies().get('selected_role')?.value || '')) redirect('/roles');
    if (!financeSections.some(section => section.slug === params.section)) notFound();
    return <FinanceAdmin key={params.section} section={params.section} />;
}
