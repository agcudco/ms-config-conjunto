'use client';
import { FormEvent, useEffect, useState } from 'react';
import { FinanceTable, type FinanceColumn as Col } from './FinanceTable';

import { Dialog } from 'primereact/dialog';
import FinanceAccount from './FinanceAccount';
import { api, base, currentMonth, money, type Pago } from './api';
import { PreviewButton } from '../documentos/DocumentosVivienda';
import styles from './Finance.module.css';

type SetItem = { id: string; nombre: string; codigo: string };
type Unit = { id: string; codigo: string; alicuota: number };
type Rubro = { id: string; codigo: string; nombre: string; tipo: string };
type Budget = { id: string; anio: number; acta: string; total: number; reservaPct: number; moraPct: number; automatico: boolean };
type Period = { mes: string; cerrado: boolean; ingresos: number; reserva: number; comun: number };
type Summary = {
    rubros: Rubro[];
    presupuestos: Budget[];
    partidas: { presupuestoId: string; rubroId: string; monto: number }[];
    periodos: Period[];
    unidades: Unit[];
    fondos: { id: string; mes: string; fondo: string; monto: number; concepto: string; acta?: string }[];
    pendientes: Pago[];
    morosos: { unidadId: string; codigo: string; saldo: number; vencido: number; diasAtraso: number }[];
    extraordinarias: { id: string; mes: string; concepto: string; acta: string; vence: string; total: number; viviendas: number }[];
};
type Dist = { unidadId: string; codigo: string; alicuota: number; valor: number };
type Modal = 'rubro' | 'presupuesto' | 'extra' | 'alicuotas' | 'generar' | 'retiro' | 'cuenta' | 'revision' | 'detalle' | 'cierre' | 'simulacion' | null;
const titles: Record<Exclude<Modal, null>, string> = {
    rubro: 'Nuevo rubro',
    presupuesto: 'Nuevo presupuesto',
    extra: 'Nueva cuota extraordinaria',
    alicuotas: 'Configurar alícuotas',
    generar: 'Generar expensas',
    retiro: 'Nuevo retiro de fondo',
    cuenta: 'Estado de cuenta',
    revision: 'Revisar comprobante',
    detalle: 'Detalle del presupuesto',
    cierre: 'Cerrar período',
    simulacion: 'Simulación mensual'
};
const Btn = ({ children, onClick }: { children: React.ReactNode; onClick: () => void }) => (
    <button type="button" className="p-button p-component p-button-sm" onClick={onClick}>
        {children}
    </button>
);
const field = (label: string, name: string, type = 'text', extra: React.InputHTMLAttributes<HTMLInputElement> = {}) => (
    <label>
        {label}
        <input name={name} type={type} required {...extra} />
    </label>
);
const cash = (field: string, header: string): Col => ({ field, header, body: (r) => money(r[field]) });
export default function FinanceAdmin({ section }: { section: string }) {
    const [sets, setSets] = useState<SetItem[]>([]),
        [id, setId] = useState(''),
        [s, setS] = useState<Summary>();
    const [modal, setModal] = useState<Modal>(null),
        [selected, setSelected] = useState(''),
        [month, setMonth] = useState(currentMonth),
        [dist, setDist] = useState<Dist[]>([]);
    const [lines, setLines] = useState([{ rubroId: '', monto: '' }]),
        [weights, setWeights] = useState<Record<string, string>>({}),
        [error, setError] = useState(''),
        [message, setMessage] = useState(''),
        [busy, setBusy] = useState(false);
    const root = '/conjuntos/' + id;
    useEffect(() => {
        fetch('/api/backend/conjunto/conjuntos?pagina=1&tamano=100')
            .then((r) => {
                if (!r.ok) throw Error('No se pudieron consultar conjuntos');
                return r.json();
            })
            .then((d) => {
                setSets(d.datos || []);
                setId(d.datos?.[0]?.id || '');
            })
            .catch((e) => setError(e.message));
    }, []);
    const refresh = async () => {
        if (!id) return;
        const data = await api<Summary>(root);
        setS(data);
        setWeights(Object.fromEntries(data.unidades.map((u) => [u.id, String(u.alicuota ?? '')])));
    };
    useEffect(() => {
        setS(undefined);
        setDist([]);
        setModal(null);
        refresh().catch((e) => setError(e.message));
    }, [id]);
    const open = (m: Modal, record = '') => {
        setSelected(record);
        setError('');
        setMessage('');
        setLines([{ rubroId: '', monto: '' }]);
        setModal(m);
    };
    const run = async (fn: () => Promise<unknown>, msg: string, close = true) => {
        setBusy(true);
        setError('');
        try {
            await fn();
            await refresh();
            setMessage(msg);
            if (close) setModal(null);
        } catch (e) {
            setError((e as Error).message);
        } finally {
            setBusy(false);
        }
    };
    const submit = (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        const f = new FormData(e.currentTarget);
        const n = (k: string) => Number(f.get(k));
        let path = '',
            body: unknown,
            method = 'POST';
        switch (modal) {
            case 'rubro':
                path = root + '/rubros';
                body = { codigo: f.get('codigo'), nombre: f.get('nombre'), tipo: f.get('tipo'), referencia: f.get('referencia') || null };
                break;
            case 'presupuesto':
                path = root + '/presupuestos';
                body = {
                    anio: n('anio'),
                    acta: f.get('acta'),
                    reservaPct: n('reserva'),
                    moraPct: n('mora'),
                    vencimientoDia: n('vence'),
                    automatico: f.get('automatico') === 'on',
                    partidas: lines.map((l) => ({ rubroId: l.rubroId, monto: Number(l.monto) }))
                };
                break;
            case 'extra':
                path = root + '/extraordinarias';
                body = { mes: f.get('mes'), concepto: f.get('concepto'), acta: f.get('acta'), vence: f.get('vence'), total: n('total'), unidadId: f.get('unidadId') || null };
                break;
            case 'alicuotas':
                path = root + '/alicuotas';
                method = 'PUT';
                body = s?.unidades.map((u) => ({ unidadId: u.id, porcentaje: Number(weights[u.id]) }));
                break;
            case 'generar':
                path = root + '/periodos/' + month;
                break;
            case 'retiro':
                path = root + '/fondos/retiros';
                body = { fondo: f.get('fondo'), monto: n('monto'), concepto: f.get('concepto'), acta: f.get('acta') };
                break;
            case 'revision':
                path = '/pagos/' + selected + '/revision';
                body = { aprobar: f.get('decision') === 'aprobar', motivo: f.get('motivo') };
                break;
            case 'cierre':
                path = root + '/periodos/' + selected + '/cierre';
                break;
            default:
                return;
        }
        void run(() => api(path, method, body), 'Operación registrada.');
    };
    const newButton = (m: Modal) => (
        <Btn onClick={() => open(m)}>
            <i className="pi pi-plus mr-2" />
            Nuevo
        </Btn>
    );
    const simulate = async () => {
        setError('');
        setMessage('');
        setDist([]);
        setModal('simulacion');
        setBusy(true);
        try {
            setDist(await api<Dist[]>(root + '/simulacion/' + month));
        } catch (e) {
            setError((e as Error).message);
        } finally {
            setBusy(false);
        }
    };
    const views = s
        ? [
              {
                  slug: 'rubros',
                  title: 'Rubros',
                  rows: s.rubros,
                  action: newButton('rubro'),
                  columns: [
                      { field: 'codigo', header: 'Código' },
                      { field: 'nombre', header: 'Nombre' },
                      { field: 'tipo', header: 'Tipo' }
                  ]
              },
              {
                  slug: 'presupuestos',
                  title: 'Presupuestos',
                  rows: s.presupuestos,
                  action: newButton('presupuesto'),
                  columns: [
                      { field: 'anio', header: 'Año' },
                      { field: 'acta', header: 'Acta' },
                      cash('total', 'Total anual'),
                      { field: 'reservaPct', header: 'Reserva %' },
                      { field: 'moraPct', header: 'Mora %' },
                      { field: 'automatico', header: 'Generación', body: (r: any) => (r.automatico ? 'Automática' : 'Manual') },
                      { field: 'id', header: 'Acciones', body: (r: any) => <Btn onClick={() => open('detalle', r.id)}>Ver partidas</Btn> }
                  ]
              },
              {
                  slug: 'expensas',
                  title: 'Expensas',
                  rows: s.periodos,
                  action: (
                      <div className={styles.actions}>
                          <input aria-label="Período" type="month" value={month} onChange={(e) => setMonth(e.target.value)} />
                          <Btn onClick={() => void simulate()}>Simular</Btn>
                          <Btn onClick={() => open('generar')}>Generar expensas</Btn>
                      </div>
                  ),
                  columns: [
                      { field: 'mes', header: 'Período' },
                      { field: 'cerrado', header: 'Estado', body: (r: any) => (r.cerrado ? 'Cerrado' : 'Abierto') },
                      { field: 'mes', header: 'Acciones', body: (r: any) => (!r.cerrado && r.mes < currentMonth() ? <Btn onClick={() => open('cierre', r.mes)}>Cerrar</Btn> : null) }
                  ]
              },
              {
                  slug: 'cuotas-extraordinarias',
                  title: 'Cuotas extraordinarias',
                  rows: s.extraordinarias || [],
                  action: newButton('extra'),
                  columns: [
                      { field: 'mes', header: 'Período' },
                      { field: 'concepto', header: 'Concepto' },
                      { field: 'acta', header: 'Acta' },
                      { field: 'vence', header: 'Vencimiento' },
                      cash('total', 'Total'),
                      { field: 'viviendas', header: 'Viviendas' }
                  ]
              },
              {
                  slug: 'alicuotas',
                  title: 'Alícuotas',
                  rows: s.unidades,
                  action: <Btn onClick={() => open('alicuotas')}>Configurar</Btn>,
                  columns: [
                      { field: 'codigo', header: 'Vivienda' },
                      { field: 'alicuota', header: 'Porcentaje' }
                  ]
              },
              {
                  slug: 'comprobantes',
                  title: 'Comprobantes',
                  rows: s.pendientes,
                  columns: [
                      { field: 'unidadId', header: 'Vivienda', body: (r: any) => s.unidades.find((u) => u.id === r.unidadId)?.codigo },
                      { field: 'fecha', header: 'Fecha' },
                      cash('monto', 'Valor'),
                      {
                          field: 'id',
                          header: 'Acciones',
                          body: (r: any) => (
                              <div className={styles.actions}>
                                  {r.comprobante && <PreviewButton url={base + '/pagos/' + r.id + '/comprobante'} />}
                                  <Btn onClick={() => open('revision', r.id)}>Revisar</Btn>
                              </div>
                          )
                      }
                  ]
              },
              {
                  slug: 'morosidad',
                  title: 'Morosidad',
                  rows: s.morosos,
                  columns: [
                      { field: 'codigo', header: 'Vivienda' },
                      cash('saldo', 'Saldo'),
                      cash('vencido', 'Vencido'),
                      { field: 'diasAtraso', header: 'Días de atraso' },
                      { field: 'unidadId', header: 'Acciones', body: (r: any) => <Btn onClick={() => open('cuenta', r.unidadId)}>Consultar</Btn> }
                  ]
              },
              {
                  slug: 'cuentas',
                  title: 'Cuentas por vivienda',
                  rows: s.unidades,
                  columns: [
                      { field: 'codigo', header: 'Vivienda' },
                      { field: 'alicuota', header: 'Alícuota %' },
                      { field: 'id', header: 'Acciones', body: (r: any) => <Btn onClick={() => open('cuenta', r.id)}>Estado de cuenta</Btn> }
                  ]
              },
              {
                  slug: 'cierres',
                  title: 'Cierres mensuales',
                  rows: s.periodos,
                  columns: [
                      { field: 'mes', header: 'Período' },
                      { field: 'cerrado', header: 'Estado', body: (r: any) => (r.cerrado ? 'Cerrado' : 'Abierto') },
                      cash('ingresos', 'Ingresos'),
                      cash('reserva', 'Reserva'),
                      cash('comun', 'Común'),
                      { field: 'mes', header: 'Acciones', body: (r: any) => (!r.cerrado && r.mes < currentMonth() ? <Btn onClick={() => open('cierre', r.mes)}>Cerrar</Btn> : null) }
                  ]
              },
              {
                  slug: 'fondos',
                  title: 'Movimientos de fondos',
                  rows: s.fondos,
                  action: newButton('retiro'),
                  columns: [{ field: 'mes', header: 'Período' }, { field: 'fondo', header: 'Fondo' }, cash('monto', 'Monto'), { field: 'concepto', header: 'Concepto' }, { field: 'acta', header: 'Acta' }]
              }
          ]
        : [];
    return (
        <div className={styles.wrap}>
            <div className="card mb-0">
                <div className={styles.header}>
                    <h2>Gestión financiera</h2>
                    <label className={styles.field}>
                        Conjunto
                        <select value={id} onChange={(e) => setId(e.target.value)}>
                            {sets.map((x) => (
                                <option key={x.id} value={x.id}>
                                    {x.nombre} ({x.codigo})
                                </option>
                            ))}
                        </select>
                    </label>
                </div>
            </div>
            {error && !modal && (
                <div role="alert" className={styles.error}>
                    {error}
                </div>
            )}
            {message && (
                <div role="status" className={styles.success}>
                    {message}
                </div>
            )}
            {s && (
                <div className="card">
                    <div className={styles.metrics}>
                        {[
                            ['Presupuestos', s.presupuestos.length],
                            ['Comprobantes pendientes', s.pendientes.length],
                            ['Viviendas en mora', s.morosos.length],
                            ['Cartera vencida', money(s.morosos.reduce((a, b) => a + Number(b.vencido), 0))]
                        ].map(([k, v]) => (
                            <div className={styles.metric} key={k}>
                                <span>{k}</span>
                                <strong>{v}</strong>
                            </div>
                        ))}
                    </div>
                    {views
                        .filter((view) => view.slug === section)
                        .map((view) => (
                            <div className={styles.records} key={view.slug}>
                                <div className={styles.header}>
                                    <h3>{view.title}</h3>
                                    {view.action}
                                </div>
                                <FinanceTable rows={view.rows} columns={view.columns} />
                            </div>
                        ))}
                </div>
            )}
            <Dialog header={modal ? titles[modal] : ''} visible={!!modal} onHide={() => setModal(null)} modal style={{ width: 'min(760px, 95vw)' }} draggable={false}>
                {error && (
                    <div role="alert" className={styles.error}>
                        {error}
                    </div>
                )}
                {modal === 'cuenta' && <FinanceAccount key={selected} unitId={selected} admin onChange={() => void refresh()} />}
                {modal === 'simulacion' && <FinanceTable rows={dist} columns={[{ field: 'codigo', header: 'Vivienda' }, { field: 'alicuota', header: 'Alícuota %' }, cash('valor', 'Valor')]} />}
                {modal === 'detalle' && (
                    <FinanceTable rows={s?.partidas.filter((p) => p.presupuestoId === selected) || []} columns={[{ field: 'rubroId', header: 'Rubro', body: (r) => s?.rubros.find((x) => x.id === r.rubroId)?.nombre }, cash('monto', 'Valor')]} />
                )}
                {modal && modal !== 'cuenta' && modal !== 'detalle' && modal !== 'simulacion' && (
                    <form className={styles.form} onSubmit={submit}>
                        {modal === 'rubro' && (
                            <>
                                {field('Código', 'codigo', 'text', { maxLength: 40 })}
                                {field('Nombre', 'nombre', 'text', { maxLength: 160 })}
                                <label>
                                    Tipo
                                    <select name="tipo">
                                        <option>EGRESO</option>
                                        <option>INGRESO</option>
                                        <option>RESERVA</option>
                                    </select>
                                </label>
                                <label>
                                    Referencia
                                    <input name="referencia" maxLength={250} />
                                </label>
                            </>
                        )}
                        {modal === 'presupuesto' && (
                            <>
                                {field('Año', 'anio', 'number', { min: 2000, max: 2100, defaultValue: currentMonth().slice(0, 4) })}
                                {field('Acta', 'acta')}
                                {field('Reserva %', 'reserva', 'number', { min: 0, max: 100, step: '.0001', defaultValue: 0 })}
                                {field('Mora %', 'mora', 'number', { min: 0, max: 100, step: '.0001', defaultValue: 0 })}
                                {field('Día de vencimiento', 'vence', 'number', { min: 1, max: 28, defaultValue: 10 })}
                                <label>
                                    <span>
                                        <input type="checkbox" name="automatico" /> Generación automática
                                    </span>
                                </label>
                                <strong>Partidas</strong>
                                {lines.map((l, i) => (
                                    <div key={i} className={styles.partida}>
                                        <select required value={l.rubroId} onChange={(e) => setLines((a) => a.map((x, j) => (i === j ? { ...x, rubroId: e.target.value } : x)))}>
                                            <option value="">Rubro</option>
                                            {s?.rubros
                                                .filter((r) => r.tipo === 'EGRESO')
                                                .map((r) => (
                                                    <option key={r.id} value={r.id}>
                                                        {r.nombre}
                                                    </option>
                                                ))}
                                        </select>
                                        <input type="number" required min=".01" step=".01" value={l.monto} onChange={(e) => setLines((a) => a.map((x, j) => (i === j ? { ...x, monto: e.target.value } : x)))} />
                                        <button type="button" disabled={lines.length === 1} onClick={() => setLines((a) => a.filter((_, j) => i !== j))}>
                                            Quitar
                                        </button>
                                    </div>
                                ))}
                                <Btn onClick={() => setLines((a) => [...a, { rubroId: '', monto: '' }])}>Añadir partida</Btn>
                                <strong>Total: {money(lines.reduce((a, l) => a + Number(l.monto), 0))}</strong>
                            </>
                        )}
                        {modal === 'extra' && (
                            <>
                                {field('Período', 'mes', 'month', { defaultValue: month })}
                                {field('Concepto', 'concepto')}
                                {field('Acta', 'acta')}
                                {field('Vencimiento', 'vence', 'date')}
                                {field('Valor total', 'total', 'number', { min: '.01', step: '.01' })}
                                <label>
                                    Vivienda
                                    <select name="unidadId">
                                        <option value="">Todas según alícuota</option>
                                        {s?.unidades.map((u) => (
                                            <option key={u.id} value={u.id}>
                                                {u.codigo}
                                            </option>
                                        ))}
                                    </select>
                                </label>
                            </>
                        )}
                        {modal === 'alicuotas' && (
                            <>
                                <FinanceTable
                                    rows={s?.unidades || []}
                                    columns={[
                                        { field: 'codigo', header: 'Vivienda' },
                                        {
                                            field: 'alicuota',
                                            header: 'Porcentaje',
                                            body: (r) => <input type="number" required min=".0001" max="100" step=".0001" value={weights[r.id] || ''} onChange={(e) => setWeights((w) => ({ ...w, [r.id]: e.target.value }))} />
                                        }
                                    ]}
                                />
                                <strong>
                                    Total{' '}
                                    {Object.values(weights)
                                        .reduce((a, b) => a + Number(b), 0)
                                        .toFixed(4)}{' '}
                                    %
                                </strong>
                            </>
                        )}
                        {modal === 'generar' && (
                            <label>
                                Período
                                <input type="month" required value={month} onChange={(e) => setMonth(e.target.value)} />
                            </label>
                        )}
                        {modal === 'cierre' && <p>¿Confirma el cierre del período {selected}?</p>}
                        {modal === 'retiro' && (
                            <>
                                <label>
                                    Fondo
                                    <select name="fondo">
                                        <option>RESERVA</option>
                                        <option>COMUN</option>
                                    </select>
                                </label>
                                {field('Monto', 'monto', 'number', { min: '.01', step: '.01' })}
                                {field('Concepto', 'concepto')}
                                {field('Acta', 'acta')}
                            </>
                        )}
                        {modal === 'revision' && (
                            <>
                                <PreviewButton url={base + '/pagos/' + selected + '/comprobante'} />
                                <label>
                                    Decisión
                                    <select name="decision">
                                        <option value="aprobar">Aprobar</option>
                                        <option value="rechazar">Rechazar</option>
                                    </select>
                                </label>
                                <label>
                                    Motivo de rechazo
                                    <input name="motivo" maxLength={300} />
                                </label>
                            </>
                        )}
                        <div className={styles.actions}>
                            <button className="p-button p-component" disabled={busy}>
                                {modal === 'cierre' ? 'Confirmar cierre' : 'Guardar'}
                            </button>
                            <button type="button" className="p-button p-component p-button-text" onClick={() => setModal(null)}>
                                Cancelar
                            </button>
                        </div>
                    </form>
                )}
            </Dialog>
        </div>
    );
}
