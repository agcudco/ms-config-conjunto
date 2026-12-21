export const base = '/api/backend/conjunto/finanzas';
export async function api<T = unknown>(path: string, method = 'GET', body?: unknown): Promise<T> {
    const r = await fetch(base + path, { method, headers: { 'Content-Type': 'application/json' }, body: body === undefined ? undefined : JSON.stringify(body), cache: 'no-store' });
    const raw = await r.text();
    let value: any;
    try {
        value = raw ? JSON.parse(raw) : undefined;
    } catch {
        value = raw;
    }
    if (!r.ok) throw new Error(value?.mensaje || value?.message || value?.detail || value?.error || 'No se pudo completar la operación (' + r.status + ')');
    return value as T;
}
export const money = (v: number | string | undefined) => new Intl.NumberFormat('es-EC', { style: 'currency', currency: 'USD' }).format(Number(v ?? 0));
export const currentMonth = () => new Intl.DateTimeFormat('sv-SE', { timeZone: 'America/Guayaquil', year: 'numeric', month: '2-digit' }).format(new Date());
export async function proof(file: File | null) {
    if (!file?.size) return {};
    if (file.size > 2097152) throw new Error('El comprobante no puede superar 2 MB.');
    const data = await new Promise<string>((resolve, reject) => {
        const r = new FileReader();
        r.onload = () => resolve(String(r.result).split(',')[1]);
        r.onerror = reject;
        r.readAsDataURL(file);
    });
    return { mime: file.type, comprobante: data };
}
export type Pago = { id: string; unidadId: string; monto: number; disponible: number; metodo: string; referencia?: string; situacion: string; recibo?: string; fecha: string; fechaAprobacion?: string; comprobante: boolean; motivo?: string };
export type Cuenta = {
    unidadId: string;
    codigo: string;
    periodoActualGenerado: boolean;
    generado: number;
    mora: number;
    abonado: number;
    saldo: number;
    credito: number;
    avisos: string[];
    cargos: { id: string; mes: string; tipo: string; concepto: string; vence: string; monto: number; mora: number; abonado: number; saldo: number }[];
    pagos: Pago[];
    acuerdos: { id: string; referencia: string; saldoInicial: number; situacion: string; cronograma: { vencimiento: string; monto: number; cubierto: number; estado: string }[] }[];
};
