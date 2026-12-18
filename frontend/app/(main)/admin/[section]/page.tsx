import { notFound } from 'next/navigation';
import AdminManagement from '../../../../components/admin/AdminManagement';
import { adminConfigs } from '../../../../lib/admin';
export default function Page({ params }: { params: { section: string } }) {
    if (!adminConfigs[params.section] && !['roles-usuario', 'modulos-rol', 'restablecer-contrasena'].includes(params.section)) notFound();
    return <AdminManagement key={params.section} section={params.section} />;
}
