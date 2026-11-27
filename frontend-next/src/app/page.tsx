import Image from 'next/image';
import { Login } from '../components/login';

export default function Home() {
  return (
    <main>
      <section className="panel login-panel">
        <Image className="login-logo" src="/primereact-logo.png" alt="PrimeReact" width={64} height={64} unoptimized />
        <span className="brand">Complexivo ISOJ</span>
        <h1>Iniciar sesión</h1>
        <Login />
      </section>
    </main>
  );
}
