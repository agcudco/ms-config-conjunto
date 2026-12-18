/* eslint-disable @next/next/no-img-element */
'use client';
import { useState, type FormEvent } from 'react';
import { Button } from 'primereact/button';
import { Checkbox } from 'primereact/checkbox';
import { Dialog } from 'primereact/dialog';
import { InputText } from 'primereact/inputtext';
import { Password } from 'primereact/password';

export default function LoginPage() {
    const [identifier, setIdentifier] = useState('');
    const [password, setPassword] = useState('');
    const [remember, setRemember] = useState(false);
    const [pending, setPending] = useState(false);
    const [error, setError] = useState('');
    const [help, setHelp] = useState(false);
    async function submit(event: FormEvent) {
        event.preventDefault();
        if (pending) return;
        setPending(true); setError('');
        try {
            const response = await fetch('/api/session', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ identifier, password, remember }) });
            if (!response.ok) throw new Error(response.status === 429 ? 'Demasiados intentos. Intenta nuevamente en un minuto.' : 'Usuario o contraseña incorrectos.');
            window.location.assign('/roles');
        } catch (reason) { setError(reason instanceof Error ? reason.message : 'No se pudo iniciar sesión.'); setPending(false); }
    }
    return <div className="surface-ground flex align-items-center justify-content-center min-h-screen px-3 py-5">
        <div className="flex flex-column align-items-center w-full" style={{ maxWidth: '44rem' }}>
            <img src="/layout/images/primefaces.svg" alt="PrimeFaces" width="90" height="90" className="mb-5" />
            <div className="w-full" style={{ borderRadius: '56px', padding: '5px', background: 'linear-gradient(180deg, #6861ff 10%, rgba(104,97,255,0) 32%)' }}>
                <div className="surface-card w-full py-6 md:py-7 px-4 md:px-6" style={{ borderRadius: '53px' }}>
                    <div className="text-center mb-5">
                        <img src="/demo/images/login/avatar.png" alt="" width="56" height="56" className="border-circle mb-3" />
                        <h1 className="text-900 text-3xl font-medium mt-0 mb-3">¡Bienvenido!</h1>
                        <span className="text-600 text-lg">Inicia sesión para continuar</span>
                    </div>
                    <form onSubmit={submit}>
                        <label htmlFor="identifier" className="block text-900 text-xl font-medium mb-2">Usuario o correo electrónico</label>
                        <InputText id="identifier" value={identifier} onChange={e => setIdentifier(e.target.value)} placeholder="Usuario o correo electrónico" autoComplete="username" required className="w-full p-3 mb-4" />
                        <label htmlFor="password" className="block text-900 text-xl font-medium mb-2">Contraseña</label>
                        <Password inputId="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="Contraseña" autoComplete="current-password" required feedback={false} toggleMask className="w-full mb-4" inputClassName="w-full p-3" />
                        <div className="flex flex-wrap align-items-center justify-content-between gap-3 mb-5">
                            <div className="flex align-items-center gap-2"><Checkbox inputId="remember" checked={remember} onChange={e => setRemember(!!e.checked)} /><label htmlFor="remember" className="text-600">Recordarme</label></div>
                            <Button type="button" label="¿Olvidaste tu contraseña?" icon="pi pi-question-circle" link className="p-0" onClick={() => setHelp(true)} />
                        </div>
                        {error && <p className="p-error" role="alert">{error}</p>}
                        <Button type="submit" label="Iniciar sesión" icon="pi pi-sign-in" loading={pending} className="w-full p-3 text-xl" style={{ background: '#6861f5', borderColor: '#6861f5' }} />
                    </form>
                </div>
            </div>
        </div>
        <Dialog header="Recuperar acceso" visible={help} onHide={() => setHelp(false)} modal style={{ width: 'min(28rem, 95vw)' }}>Contacta al administrador para restablecer tu contraseña.</Dialog>
    </div>;
}
