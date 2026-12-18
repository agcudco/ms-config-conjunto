'use client';
/* eslint-disable @next/next/no-img-element */
import { useState } from 'react';
import Link from 'next/link';
import { Button } from 'primereact/button';
import { Divider } from 'primereact/divider';

const features = [
    ['pi-building', 'Información del conjunto', 'Consulta y administra la información de Los Arupos.'],
    ['pi-map', 'Etapas y manzanas', 'Organiza la estructura residencial de forma ordenada.'],
    ['pi-home', 'Viviendas y unidades', 'Gestiona casas, departamentos y sus ubicaciones.'],
    ['pi-sitemap', 'Bloques y torres', 'Relaciona edificios, pisos y unidades inmobiliarias.'],
    ['pi-users', 'Usuarios y perfiles', 'Mantén actualizada la información de los usuarios.'],
    ['pi-shield', 'Roles y accesos', 'Trabaja con las opciones asignadas a tu rol.']
];
export default function LandingPage() {
    const [menuOpen, setMenuOpen] = useState(false);
    return <div className="surface-0"><div id="inicio" className="landing-wrapper overflow-hidden mx-auto" style={{ maxWidth: '1600px' }}>
        <header className="flex align-items-center justify-content-between flex-wrap gap-3 py-4 px-4 lg:px-8">
            <Link href="/" className="flex align-items-center gap-3"><img src="/layout/images/primefaces.svg" width="44" height="44" alt="PrimeFaces" /><span className="text-900 font-medium text-2xl">Los Arupos</span></Link>
            <Button icon={menuOpen ? 'pi pi-times' : 'pi pi-bars'} text className="lg:hidden" aria-label="Abrir navegación" aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)} />
            <nav aria-label="Navegación principal" className={`${menuOpen ? 'flex' : 'hidden'} lg:flex flex-column lg:flex-row align-items-center gap-4 w-full lg:w-auto`}>
                {[['#inicio', 'Inicio'], ['#funcionalidades', 'Funcionalidades'], ['#conjunto', 'El conjunto']].map(([href, text]) => <a key={href} href={href} className="text-900 font-medium py-2" onClick={() => setMenuOpen(false)}>{text}</a>)}
                <Link href="/auth/login" className="p-button p-button-rounded gap-2"><i className="pi pi-sign-in" />Iniciar sesión</Link>
            </nav>
        </header>
        <section className="grid m-0 align-items-center px-4 lg:px-8 py-6 lg:py-8" style={{ background: 'radial-gradient(ellipse at 85% 40%, #eef0ba 0%, #d7e8ff 52%, #f7fafc 100%)', borderRadius: '0 0 48px 48px' }}>
            <div className="col-12 lg:col-6 p-3 lg:pr-6"><span className="text-primary font-semibold text-sm uppercase">Conjunto residencial Los Arupos</span><h1 className="text-5xl lg:text-6xl text-gray-900 line-height-2 mt-3 mb-4"><span className="font-light block">Tu conjunto,</span>mejor organizado.</h1><p className="text-xl text-gray-700 line-height-3 mb-5">Un espacio para administrar la comunidad, organizar sus viviendas y mantener la información del conjunto al día.</p><div className="flex flex-wrap gap-3"><Link href="/auth/login" className="p-button p-button-rounded p-3 gap-2"><i className="pi pi-arrow-right" />Ingresar a la plataforma</Link><a href="#funcionalidades" className="p-button p-button-outlined p-button-rounded p-3 gap-2"><i className="pi pi-compass" />Conocer más</a></div></div>
            <div className="col-12 lg:col-6 p-3"><div className="surface-card border-round-3xl shadow-4 p-4 lg:p-5"><div className="flex align-items-center justify-content-between mb-4"><div className="flex align-items-center gap-2"><i className="pi pi-building text-primary text-xl" /><strong className="text-900 text-xl">Los Arupos</strong></div><span className="bg-green-100 text-green-700 border-round px-2 py-1 text-sm">Nuestra comunidad</span></div><div className="grid">{[['pi-map', 'Etapas', 'Organización'], ['pi-th-large', 'Manzanas', 'Ubicación'], ['pi-home', 'Viviendas', 'Comunidad'], ['pi-building', 'Torres', 'Estructura']].map(([icon, name, subtitle]) => <div className="col-6" key={name}><div className="surface-50 border-1 surface-border border-round-xl p-4"><i className={`pi ${icon} text-primary text-3xl mb-3 block`} /><strong className="text-900 block mb-1">{name}</strong><span className="text-600 text-sm">{subtitle}</span></div></div>)}</div><Divider /><p className="text-600 text-sm m-0"><i className="pi pi-lock mr-2" />Acceso a los módulos según tu rol.</p></div></div>
        </section>
        <section id="funcionalidades" className="px-4 lg:px-8 py-7"><div className="text-center mb-6"><h2 className="text-900 text-4xl font-normal mb-2">Todo en un solo lugar</h2><p className="text-600 text-xl">Herramientas para la gestión diaria del conjunto.</p></div><div className="grid">{features.map(([icon, title, text], index) => <div className="col-12 md:col-6 lg:col-4 p-3" key={title}><div className="border-round-xl p-1 h-full" style={{ background: index % 2 ? 'linear-gradient(135deg,#dbeafe,#faf5ff)' : 'linear-gradient(135deg,#e0e7ff,#dcfce7)' }}><div className="surface-card border-round-xl p-4 h-full"><span className="inline-flex align-items-center justify-content-center bg-primary-50 border-round-xl mb-3" style={{ width: '3rem', height: '3rem' }}><i className={`pi ${icon} text-primary text-xl`} /></span><h3 className="text-xl text-900 mb-2">{title}</h3><p className="text-600 line-height-3 m-0">{text}</p></div></div></div>)}</div></section>
        <section id="conjunto" className="px-4 lg:px-8 py-6"><div className="grid align-items-center surface-50 border-round-3xl p-4 lg:p-6"><div className="col-12 md:col-5 text-center"><i className="pi pi-sitemap text-primary" style={{ fontSize: '6rem' }} /><p className="text-primary font-semibold mt-4">Conjunto → Etapa → Manzana → Vivienda</p></div><div className="col-12 md:col-7"><h2 className="text-900 text-4xl font-normal">Una estructura clara para tu comunidad</h2><p className="text-600 text-xl line-height-3">Relaciona las etapas y manzanas con sus viviendas o torres. Consulta cada nivel y administra la información desde un espacio de trabajo adaptado a tus permisos.</p><Link href="/auth/login" className="p-button p-button-text gap-2"><i className="pi pi-sign-in" />Acceder con mi usuario</Link></div></div></section>
        <section className="px-4 lg:px-8 py-6 text-center"><div className="border-round-3xl p-5 lg:p-7" style={{ background: 'linear-gradient(115deg,#4f46e5,#7c3aed)' }}><h2 className="text-white text-4xl font-normal mt-0">Bienvenido a Los Arupos</h2><p className="text-white text-xl mb-4">Inicia sesión, selecciona tu rol y accede a tus módulos.</p><Link href="/auth/login" className="p-button p-button-rounded bg-white text-indigo-600 border-white gap-2"><i className="pi pi-sign-in" />Iniciar sesión</Link></div></section>
        <footer className="px-4 lg:px-8 py-5 border-top-1 surface-border flex flex-wrap gap-4 align-items-center justify-content-between"><Link href="/" className="flex align-items-center gap-3"><img src="/layout/images/primefaces.svg" alt="PrimeFaces" width="36" height="36" /><span className="text-900 font-medium text-xl">Los Arupos</span></Link><span className="text-600">Gestión de conjuntos residenciales</span><a href="#inicio" className="text-primary"><i className="pi pi-arrow-up mr-2" />Volver al inicio</a></footer>
    </div></div>;
}
