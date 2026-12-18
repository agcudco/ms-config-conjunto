'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { Button } from 'primereact/button';
import { Dropdown } from 'primereact/dropdown';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { TabView, TabPanel } from 'primereact/tabview';
import { Dialog } from 'primereact/dialog';
import { InputText } from 'primereact/inputtext';
import { InputNumber } from 'primereact/inputnumber';
import { Checkbox } from 'primereact/checkbox';
import { Tag } from 'primereact/tag';
import { listAll, type Row } from '../../lib/conjunto-form';
import { adminList } from '../../lib/admin';

type Group = 'titulares' | 'ocupaciones' | 'vehiculos' | 'anexos' | 'visitas';
type History = Record<Group, Row[]> & { porcentajeTitularidad: number; estadoOcupacion: string };
type Action = Group | 'transferencia' | 'cierre';
type Form = Record<string, string | number | boolean | null>;
type PersonShare = { usuarioId: string; porcentaje: number };
const groups: { key: Group; label: string; title: string; columns: [string,string][] }[] = [
    { key:'titulares', label:'Copropietarios', title:'Asignar propietario', columns:[['usuarioId','Propietario'],['porcentaje','Participación (%)'],['mandatario','Mandatario']] },
    { key:'ocupaciones', label:'Ocupaciones y contratos', title:'Registrar ocupación', columns:[['usuarioId','Ocupante'],['tipo','Tipo'],['contrato','Contrato'],['responsableExpensasId','Paga expensas']] },
    { key:'vehiculos', label:'Vehículos', title:'Registrar vehículo', columns:[['placa','Placa'],['usuarioId','Titular'],['marca','Marca'],['color','Color'],['tipo','Tipo']] },
    { key:'anexos', label:'Parqueaderos y bodegas', title:'Asignar anexo', columns:[['anexo','Anexo'],['tipo','Tipo']] },
    { key:'visitas', label:'Parqueo de visitantes', title:'Autorizar visita', columns:[['placa','Placa'],['visitante','Visitante'],['autorizacionProlongada','Más de 48 horas'],['motivo','Autorización / motivo']] }
];
const localDate = () => { const d=new Date(); return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`; };
const readable = (v: unknown) => v === true ? 'Sí' : v === false ? 'No' : v == null || v === '' ? '—' : String(v).replace(/_/g,' ');

async function request<T>(path:string, method='GET', payload?:unknown):Promise<T> {
    const r=await fetch(`/api/backend/conjunto/residentes/unidades/${path}`, {method,cache:'no-store',headers:{'Content-Type':'application/json'},body:payload===undefined?undefined:JSON.stringify(payload)});
    if(!r.ok) { const e=await r.json().catch(()=>({})); throw new Error(e.detail || e.message || `Error ${r.status}`); }
    const value=await r.text(); return value ? JSON.parse(value) as T : undefined as T;
}

export default function ResidentsManagement() {
    const [catalogs,setCatalogs]=useState<{conjuntos:Row[];unidades:Row[];anexos:Row[];usuarios:Row[];bloques:Row[];manzanas:Row[];etapas:Row[];pisos:Row[]}>({conjuntos:[],unidades:[],anexos:[],usuarios:[],bloques:[],manzanas:[],etapas:[],pisos:[]});
    const [conjunto,setConjunto]=useState<string|null>(null);
    const [bloque,setBloque]=useState<string|null>(null);
    const [unit,setUnit]=useState<string|null>(null);
    const [history,setHistory]=useState<History|null>(null);
    const [loading,setLoading]=useState(false);
    const [busy,setBusy]=useState(false);
    const [error,setError]=useState('');
    const [notice,setNotice]=useState('');
    const [action,setAction]=useState<Action|null>(null);
    const [form,setForm]=useState<Form>({});
    const [shares,setShares]=useState<PersonShare[]>([{usuarioId:'',porcentaje:100}]);
    const [closeTarget,setCloseTarget]=useState<{group:Group;id:string}|null>(null);
    const [showHistory,setShowHistory]=useState(true);

    useEffect(()=>{
        let cancelled=false; setLoading(true);
        Promise.all([listAll('conjuntos'),listAll('unidades'),listAll('anexos'),adminList('users/directorio-residentes'),listAll('bloques'),listAll('manzanas'),listAll('etapas'),listAll('pisos')])
        .then(([conjuntos,unidades,anexos,usuarios,bloques,manzanas,etapas,pisos])=>{ if(cancelled)return; setCatalogs({conjuntos,unidades,anexos,usuarios,bloques,manzanas,etapas,pisos}); const target=new URLSearchParams(window.location.search).get('unidad'); const selected=unidades.find(u=>u.id===target); if(selected){setConjunto(String(selected.conjuntoId));setUnit(String(selected.id));}else if(conjuntos.length===1)setConjunto(String(conjuntos[0].id)); })
        .catch(e=>{if(!cancelled)setError(String(e));}).finally(()=>{if(!cancelled)setLoading(false);});
        return ()=>{cancelled=true;};
    },[]);
    const load=useCallback(async(id:string)=>{
        setLoading(true); setError('');
        try { setHistory(await request<History>(id)); } catch(e){setHistory(null);setError(String(e));} finally{setLoading(false);}
    },[]);
    useEffect(()=>{let alive=true; setHistory(null); if(unit) {setLoading(true);setError('');request<History>(unit).then(h=>{if(alive)setHistory(h);}).catch(e=>{if(alive)setError(String(e));}).finally(()=>{if(alive)setLoading(false);});} return()=>{alive=false;};},[unit]);
    const userName=(id:unknown)=>{if(!id)return '—'; const u=catalogs.usuarios.find(r=>r.id===id); return u?`${u.nombres} ${u.apellidos} · ${u.cedula}`:String(id);};
    const userOptions=useMemo(()=>catalogs.usuarios.filter(u=>u.estado===true).map(u=>({label:`${u.nombres} ${u.apellidos} · ${u.cedula}`,value:String(u.id)})),[catalogs.usuarios]);
    const selectedUnit=catalogs.unidades.find(u=>u.id===unit);
    const unitBlock=(u:Row)=>u.bloqueId || catalogs.pisos.find(p=>p.id===u.pisoId)?.bloqueId;
    const unitOptions=catalogs.unidades.filter(u=>u.conjuntoId===conjunto&&(!bloque||unitBlock(u)===bloque)).map(u=>({value:String(u.id),label:`${u.codigo} · ${readable(u.tipoUnidad)}${u.estado==='INACTIVO'?' (inactiva)':''}`}));
    const anexoOptions=catalogs.anexos.filter(a=>a.conjuntoId===selectedUnit?.conjuntoId&&a.estado==='ACTIVO').map(a=>({value:String(a.id),label:`${a.codigo} · ${readable(a.tipoAnexo)}`}));
    const currentOwners=history?.titulares.filter(t=>t.vigente===true)||[];
    const ownerOptions=userOptions.filter(o=>currentOwners.some(t=>t.usuarioId===o.value));
    const occupantOptions=userOptions.filter(o=>history?.ocupaciones.some(t=>t.vigente===true&&t.usuarioId===o.value&&['PROPIETARIO_RESIDENTE','ARRENDATARIO'].includes(String(t.tipo))));
    const set=(key:string,value:Form[string])=>setForm(previous=>({...previous,[key]:value}));
    const start=(a:Action)=>{setError('');setNotice('');setAction(a);setForm({fechaInicio:a==='visitas'?`${localDate()}T08:00`:localDate(),tipo:a==='ocupaciones'?'PROPIETARIO_RESIDENTE':'',porcentaje:100,autorizacionProlongada:false});if(a==='transferencia')setShares([{usuarioId:'',porcentaje:100}]);};
    const finish=(group:Group,row:Row)=>{setCloseTarget({group,id:String(row.id)});start('cierre');};
    const mandatary=async(row:Row)=>{if(!unit||busy)return;setBusy(true);setError('');try{await request(`${unit}/titulares/${row.id}/mandatario`,'PUT');setNotice('Mandatario actualizado.');await load(unit);}catch(e){setError(String(e));}finally{setBusy(false);}};
    async function save(event:React.FormEvent){
        event.preventDefault(); if(!unit||!action||busy)return;setBusy(true);setError('');setNotice('');
        try {
            let path=action as string;let body:unknown={...form,fechaFin:form.fechaFin||null};
            if(action==='titulares')body={propietario:{usuarioId:form.usuarioId,porcentaje:form.porcentaje},fechaInicio:form.fechaInicio};
            if(action==='ocupaciones')body={usuarioId:form.usuarioId,tipo:form.tipo,fechaInicio:form.fechaInicio,fechaFin:form.fechaFin||null,contrato:form.contrato||null,responsableExpensasId:form.responsableExpensasId};
            if(action==='vehiculos')body={usuarioId:form.usuarioId,placa:form.placa,marca:form.marca,color:form.color,tipo:form.tipo,fechaInicio:form.fechaInicio};
            if(action==='anexos')body={anexoId:form.anexoId,fechaInicio:form.fechaInicio,fechaFin:form.fechaFin||null};
            if(action==='transferencia'){path='transferencias';body={propietarios:shares,mandatarioId:form.mandatarioId,motivo:form.motivo};}
            if(action==='cierre'&&closeTarget){path=`${closeTarget.group}/${closeTarget.id}/cierre`;body={motivo:form.motivo};}
            if(action==='visitas')body={placa:form.placa,visitante:form.visitante,fechaInicio:form.fechaInicio,fechaFin:form.fechaFin,autorizacionProlongada:form.autorizacionProlongada,motivo:form.motivo||null};
            await request(`${unit}/${path}`,'POST',body);setAction(null);setNotice('Operación registrada correctamente.');await load(unit);
        } catch(e){setError(String(e));} finally{setBusy(false);}
    }
    const field=(key:string,label:string,type='text',required=true)=><div className="field col-12 md:col-6" key={key}><label htmlFor={key}>{label}{required?' *':''}</label><InputText id={key} type={type} value={String(form[key]??'')} required={required} className="w-full" onChange={e=>set(key,e.target.value)} /></div>;
    const select=(key:string,label:string,options:{label:string;value:string}[],required=true)=><div className="field col-12 md:col-6" key={key}><label htmlFor={key}>{label}{required?' *':''}</label><Dropdown inputId={key} value={form[key]||null} options={options} filter showClear={!required} required={required} className="w-full" placeholder="Selecciona" onChange={e=>set(key,e.value)} /></div>;
    const renderDialog=()=>{
        if(action==='titulares')return <>{select('usuarioId','Usuario propietario',userOptions)}<div className="field col-12 md:col-6"><label htmlFor="pct">Participación (%) *</label><InputNumber inputId="pct" value={Number(form.porcentaje)} min={0.0001} max={100} maxFractionDigits={4} required className="w-full" onValueChange={e=>set('porcentaje',e.value??0)} /></div>{field('fechaInicio','Fecha de inicio','date')}</>;
        if(action==='ocupaciones')return <>{select('usuarioId','Usuario ocupante',form.tipo==='PROPIETARIO_RESIDENTE'?ownerOptions:userOptions)}{select('tipo','Tipo de ocupación',['PROPIETARIO_RESIDENTE','ARRENDATARIO','FAMILIAR','INVITADO','OTRO'].map(v=>({label:readable(v),value:v})))}{field('fechaInicio','Inicio','date')}{field('fechaFin','Fin','date',form.tipo==='ARRENDATARIO')}{field('contrato','Referencia del contrato','text',form.tipo==='ARRENDATARIO')}{select('responsableExpensasId','Responsable de expensas',userOptions.filter(o=>o.value===form.usuarioId||ownerOptions.some(p=>p.value===o.value)))}</>;
        if(action==='vehiculos')return <>{select('usuarioId','Ocupante titular del vehículo',occupantOptions)}{field('placa','Placa')}{field('marca','Marca')}{field('color','Color')}{field('tipo','Tipo de vehículo')}{field('fechaInicio','Fecha de alta','date')}</>;
        if(action==='anexos')return <>{select('anexoId','Parqueadero o bodega',anexoOptions)}{field('fechaInicio','Inicio','date')}{field('fechaFin','Fin','date',false)}</>;
        if(action==='visitas')return <>{field('placa','Placa')}{field('visitante','Nombre del visitante')}{field('fechaInicio','Inicio','datetime-local')}{field('fechaFin','Fin','datetime-local')}<div className="col-12 flex align-items-center gap-2 mb-3"><Checkbox inputId="prolongada" checked={!!form.autorizacionProlongada} onChange={e=>set('autorizacionProlongada',!!e.checked)} /><label htmlFor="prolongada">Autorizar permanencia superior a 48 horas</label></div>{field('motivo','Motivo de autorización','text',!!form.autorizacionProlongada)}</>;
        if(action==='cierre')return <>{field('motivo','Motivo de baja') }<p className="col-12 text-600">El registro se conservará en el historial.</p></>;
        if(action==='transferencia')return <div className="col-12"><p className="text-600 mt-0">La operación reemplaza la titularidad vigente y comprueba las obligaciones pendientes con el servicio financiero.</p>{shares.map((p,i)=><div key={i} className="grid align-items-end mb-2"><div className="col-7"><label>Nuevo propietario</label><Dropdown value={p.usuarioId||null} filter options={userOptions} placeholder="Selecciona usuario" className="w-full" onChange={e=>setShares(v=>v.map((r,j)=>j===i?{...r,usuarioId:e.value}:r))}/></div><div className="col-4"><label>%</label><InputNumber value={p.porcentaje} min={0.0001} max={100} maxFractionDigits={4} className="w-full" onValueChange={e=>setShares(v=>v.map((r,j)=>j===i?{...r,porcentaje:e.value??0}:r))}/></div><div className="col-1"><Button type="button" icon="pi pi-trash" text severity="danger" disabled={shares.length<2} aria-label="Quitar propietario" onClick={()=>setShares(v=>v.filter((_,j)=>i!==j))}/></div></div>)}<Button type="button" label="Agregar copropietario" text icon="pi pi-plus" onClick={()=>setShares(v=>[...v,{usuarioId:'',porcentaje:0}])}/><p className="font-semibold">Total: {shares.reduce((sum,p)=>sum+p.porcentaje,0)} %</p><div className="formgrid grid">{select('mandatarioId','Nuevo mandatario',userOptions.filter(o=>shares.some(s=>s.usuarioId===o.value)))}{field('motivo','Motivo de transferencia')}</div></div>;
        return null;
    };

    return <div className="card"><div className="flex flex-wrap align-items-center justify-content-between gap-3 mb-3"><div><h1 className="text-3xl mt-0 mb-1">Copropietarios y viviendas</h1><p className="text-600 m-0">Gestiona la titularidad, ocupación, vehículos y anexos de cada unidad.</p></div><Button label="Actualizar" icon="pi pi-refresh" outlined disabled={!unit||loading||busy} onClick={()=>unit&&load(unit)}/></div>
        {!!error&&!action&&<div role="alert" className="p-3 surface-100 border-round mb-3 text-red-600">{error}</div>}{notice&&<div role="status" className="p-3 surface-100 border-round mb-3 text-green-700">{notice}</div>}
        <div className="grid mb-3"><div className="col-12 md:col-4"><label className="block mb-2" htmlFor="resident-conjunto">Conjunto</label><Dropdown inputId="resident-conjunto" className="w-full" options={catalogs.conjuntos.map(r=>({label:String(r.nombre),value:String(r.id)}))} value={conjunto} placeholder="Seleccionar conjunto" onChange={e=>{setConjunto(e.value);setBloque(null);setUnit(null);}} /></div><div className="col-12 md:col-4"><label className="block mb-2" htmlFor="resident-bloque">Bloque / torre</label><Dropdown inputId="resident-bloque" className="w-full" options={catalogs.bloques.filter(b=>b.conjuntoId===conjunto).map(b=>({label:String(b.nombre||b.codigo),value:String(b.id)}))} value={bloque} placeholder="Todos los bloques" showClear disabled={!conjunto} onChange={e=>{setBloque(e.value||null);setUnit(null);}}/></div><div className="col-12 md:col-4"><label className="block mb-2" htmlFor="resident-unit">Unidad inmobiliaria</label><Dropdown inputId="resident-unit" className="w-full" options={unitOptions} value={unit} filter disabled={!conjunto} placeholder="Seleccionar vivienda" onChange={e=>setUnit(e.value)}/></div></div>
        {!unit&&<div className="p-5 text-center text-600"><i className="pi pi-home text-3xl mb-2 block"/>Selecciona una unidad para consultar su información.</div>}
        {history&&unit&&<><div className="flex flex-wrap gap-3 align-items-center mb-3 p-3 surface-100 border-round"><strong className="text-xl">{String(selectedUnit?.codigo)}</strong><Tag value={history.estadoOcupacion} severity={history.estadoOcupacion==='DESOCUPADA'?'info':'success'}/><span>Titularidad: <strong>{history.porcentajeTitularidad}%</strong></span>{history.porcentajeTitularidad!==100&&<Tag value="Titularidad incompleta" severity="warning"/>}<span className="ml-auto flex align-items-center gap-2"><Checkbox inputId="historial" checked={showHistory} onChange={e=>setShowHistory(!!e.checked)}/><label htmlFor="historial">Incluir historial</label></span></div>
            <TabView>{groups.map(g=><TabPanel key={g.key} header={g.label}><div className="flex flex-wrap justify-content-end gap-2 mb-3">{g.key==='titulares'&&<Button label="Transferir dominio" icon="pi pi-arrow-right-arrow-left" outlined disabled={busy||!currentOwners.length} onClick={()=>start('transferencia')}/>}<Button label={g.title} icon="pi pi-plus" disabled={busy||selectedUnit?.estado==='INACTIVO'} onClick={()=>start(g.key)}/></div><DataTable value={(history[g.key]||[]).filter(r=>showHistory||r.vigente===true)} loading={loading} paginator rows={8} scrollable emptyMessage="No hay registros"><Column header="Estado" body={(r:Row)=><Tag value={r.vigente===true?'Vigente':'Histórico'} severity={r.vigente===true?'success':'info'}/>}/>{g.columns.map(([key,label])=><Column key={key} header={label} body={(r:Row)=>key==='usuarioId'||key==='responsableExpensasId'?userName(r[key]):readable(r[key])}/>)}<Column field="fechaInicio" header="Inicio"/><Column header="Fin" body={(r:Row)=>readable(r.fechaFin)}/><Column header="Motivo de baja" body={(r:Row)=>readable(r.motivoCierre)}/><Column header="Registrado por" body={(r:Row)=>userName(r.responsable)}/><Column header="Acciones" body={(r:Row)=>r.vigente===true?(g.key==='titulares'?<Button label="Mandatario" text size="small" disabled={!!r.mandatario||busy} onClick={()=>mandatary(r)}/>:<Button label="Dar de baja" size="small" text severity="danger" disabled={busy} onClick={()=>finish(g.key,r)}/>):null}/></DataTable></TabPanel>)}</TabView></>}
        <Dialog visible={!!action} header={action==='transferencia'?'Transferencia de dominio':action==='cierre'?'Dar de baja':groups.find(g=>g.key===action)?.title} modal style={{width:'min(52rem, 95vw)'}} onHide={()=>{if(!busy){setAction(null);setError('');}}}><form onSubmit={save}>{error&&<div role="alert" className="p-3 border-round surface-100 text-red-600 mb-3">{error}</div>}<div className="formgrid grid">{renderDialog()}</div><div className="flex justify-content-end gap-2"><Button type="button" label="Cancelar" text disabled={busy} onClick={()=>setAction(null)}/><Button type="submit" label="Confirmar" icon="pi pi-check" loading={busy}/></div></form></Dialog>
    </div>;
}

