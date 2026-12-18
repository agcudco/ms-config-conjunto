import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import ResidentPortal from '../../../components/conjunto/ResidentPortal';

export default function ResidentePage() {
    if (cookies().get('selected_role')?.value !== 'RESIDENTE') redirect('/roles');
    return <ResidentPortal />;
}
