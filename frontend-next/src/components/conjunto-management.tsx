'use client';

import axios from 'axios';
import { useEffect, useState } from 'react';
import { PrimeReactProvider } from '@primereact/core';
import { Button } from 'primereact/button';
import { Tabs } from 'primereact/tabs';
import { toast } from 'primereact/toaster';
import { conjuntoCollator, conjuntoResources, conjuntoSections, type ConjuntoPage, type ConjuntoResource, type ConjuntoRow, type ConjuntoSection } from '../lib/conjunto-resources';
import { ConjuntoProgress, ConjuntoSelect } from './conjunto-controls';
import { ConjuntoTable } from './conjunto-table';
import { ConjuntoBuildingsTree } from './conjunto-buildings-tree';
import { ConjuntoPlan } from './conjunto-plan';
import { conjuntoForms } from '../lib/conjunto-fields';
import type { SaveConjunto } from './conjunto-record-dialog';
import { Notifications } from './notifications';

type ManagementView = ConjuntoSection | 'plano';
const resourcesBySection: Record<ManagementView, readonly ConjuntoResource[]> = {
  plano: conjuntoResources,
  inactivos: conjuntoResources,
  'actualizar-conjunto': ['conjuntos'],
  'gestion-etapas': ['conjuntos', 'etapas'],
  'gestion-manzanas': ['conjuntos', 'etapas', 'manzanas'],
  'gestion-viviendas': ['conjuntos', 'etapas', 'manzanas', 'unidades'],
  'gestion-bloques-torres': ['conjuntos', 'etapas', 'manzanas', 'bloques', 'pisos', 'unidades'],
};

function errorMessage(error: unknown) {
  return axios.isAxiosError(error) && typeof error.response?.data?.message === 'string'
    ? error.response.data.message : 'Inténtalo de nuevo.';
}

async function readRows(resource: ConjuntoResource, signal: AbortSignal) {
  const rows: ConjuntoRow[] = [];
  for (let page = 1; ; page++) {
    const { data } = await axios.get<ConjuntoPage>('/api/conjunto/' + resource, { params: { pagina: page }, signal });
    rows.push(...data.datos);
    if (page >= data.totalPaginas) return rows;
  }
}

type Data = Partial<Record<ConjuntoResource, ConjuntoRow[]>>;
type Save = SaveConjunto;

function displayName(row: ConjuntoRow) {
  return row.nombre || row.codigo || (row.numeroNivel == null ? row.id : 'Nivel ' + row.numeroNivel);
}

function RecordChoice({ label, rows, selected, onChange }: {
  label: string; rows: ConjuntoRow[]; selected: string; onChange: (id: string) => void;
}) {
  return <ConjuntoSelect label={label} value={selected} onChange={onChange}
    options={rows.map(row => ({ label: displayName(row), value: row.id }))} />;
}

function Inactivos({ conjuntoId, data }: { conjuntoId: string; data: Data }) {
  const [resource, setResource] = useState<ConjuntoResource>('etapas');
  const inactive = conjuntoResources.map(key => ({
    value: key,
    rows: (data[key] ?? []).filter(row => row.estado === 'INACTIVO' &&
      (key === 'conjuntos' ? row.id === conjuntoId : key === 'pisos'
        ? data.bloques?.some(block => block.conjuntoId === conjuntoId && block.id === row.bloqueId)
        : row.conjuntoId === conjuntoId)),
  }));
  const rows = inactive.find(item => item.value === resource)?.rows ?? [];
  return <>
    <ConjuntoSelect label="Tipo de registro" value={resource}
      options={inactive.map(item => ({ value: item.value,
        label: (item.value === 'conjuntos' ? 'Conjunto' : conjuntoForms[item.value].title) + ' (' + item.rows.length + ')' }))}
      onChange={value => setResource(value as ConjuntoResource)} />
    <ConjuntoTable key={resource} resource={resource} rows={rows} />
  </>;
}

function Manzanas({ conjuntoId, data, onSave }: { conjuntoId: string; data: Data; onSave: Save }) {
  const [etapaId, setEtapaId] = useState('');
  const etapas = (data.etapas ?? []).filter(row => row.conjuntoId === conjuntoId);
  return <>
    <RecordChoice label="Etapa" rows={etapas} selected={etapaId} onChange={setEtapaId} />
    {etapaId ? <ConjuntoTable key={etapaId} resource="manzanas"
      etapaCodigo={etapas.find(row => row.id === etapaId)?.codigo ?? undefined}
      rows={(data.manzanas ?? []).filter(row => row.conjuntoId === conjuntoId && row.etapaId === etapaId)}
      context={{ conjuntoId, etapaId }} onSave={onSave} />
      : <p>{etapas.length ? 'Selecciona una etapa para consultar sus manzanas.' : 'Registra una etapa para gestionar sus manzanas.'}</p>}
  </>;
}

function BloquesTorres({ conjuntoId, manzanaId, data, onSave }: {
  conjuntoId: string; manzanaId: string; data: Data; onSave: Save;
}) {
  return <ConjuntoBuildingsTree conjuntoId={conjuntoId} manzanaId={manzanaId} onSave={onSave}
    edificios={(data.bloques ?? []).filter(row => row.conjuntoId === conjuntoId && row.manzanaId === manzanaId)}
    pisos={data.pisos ?? []} unidades={(data.unidades ?? []).filter(row => row.conjuntoId === conjuntoId)} />;
}

function GestionPorManzana({ conjuntoId, data, onSave, edificios }: {
  conjuntoId: string; data: Data; onSave: Save; edificios: boolean;
}) {
  const [etapaId, setEtapaId] = useState('');
  const [manzanaId, setManzanaId] = useState('');
  const manzanas = (data.manzanas ?? []).filter(row => row.conjuntoId === conjuntoId);
  const etapas = (data.etapas ?? []).filter(row => row.conjuntoId === conjuntoId)
    .map(row => ({ value: row.id, label: displayName(row) }));
  if (manzanas.some(row => !row.etapaId)) etapas.push({ value: 'sin-etapa', label: 'Sin etapa' });
  const disponibles = etapaId
    ? manzanas.filter(row => (row.etapaId ?? 'sin-etapa') === etapaId) : [];
  return <>
    <div className="conjunto-location-filters">
        <ConjuntoSelect label="Etapa" options={etapas} value={etapaId} onChange={value => {
          setEtapaId(value);
          setManzanaId('');
        }} />
        <RecordChoice label="Manzana" rows={disponibles} selected={manzanaId} onChange={setManzanaId} />
    </div>
    {manzanaId ? edificios
      ? <BloquesTorres key={manzanaId} conjuntoId={conjuntoId} manzanaId={manzanaId} data={data} onSave={onSave} />
      : <ConjuntoTable key={manzanaId} resource="unidades" title="Viviendas"
        rows={(data.unidades ?? []).filter(row => row.conjuntoId === conjuntoId &&
          row.manzanaId === manzanaId && row.tipoUnidad === 'CASA')}
        context={{ conjuntoId, manzanaId, tipoUnidad: 'CASA' }} onSave={onSave} />
      : <p>{!etapaId
        ? etapas.length ? 'Selecciona una etapa para habilitar el selector de manzanas.' : 'Registra una etapa para continuar.'
        : disponibles.length ? 'Selecciona una manzana para continuar.' : 'No hay manzanas disponibles.'}</p>}
  </>;
}

export function ConjuntoManagement({ section }: { section: ManagementView }) {
  const [data, setData] = useState<Data>();
  const [busy, setBusy] = useState('Cargando información');
  const [error, setError] = useState('');
  const [attempt, setAttempt] = useState(0);
  const [selected, setSelected] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      const resources = resourcesBySection[section];
      try {
        // Avoid a burst of validations against the shared authentication service.
        const entries = [];
        for (const resource of resources) entries.push([resource, await readRows(resource, controller.signal)] as const);
        if (!controller.signal.aborted) setData(Object.fromEntries(entries));
      } catch (failure) {
        if (!controller.signal.aborted) setError(errorMessage(failure));
      } finally {
        if (!controller.signal.aborted) setBusy('');
      }
    }
    void load();
    return () => controller.abort();
  }, [section, attempt]);

  const save: Save = async (resource, fields, id) => {
    setBusy('Guardando cambios');
    try {
      const { data: row } = await axios.request<ConjuntoRow>({
        url: '/api/conjunto/' + resource, method: id ? 'PUT' : 'POST', params: id ? { id } : undefined, data: fields,
      });
      setData(previous => {
        const rows = previous?.[resource] ?? [];
        return { ...previous, [resource]: id ? rows.map(item => item.id === id ? row : item) : [...rows, row] };
      });
      toast.success({ title: id ? 'Registro actualizado' : 'Registro creado' });
      return true;
    } catch (failure) {
      toast.error({ title: 'No se pudo guardar el registro', description: errorMessage(failure) });
      return false;
    } finally {
      setBusy('');
    }
  };

  const visibleData: Data | undefined = !data || section === 'plano' || section === 'inactivos' ? data
    : Object.fromEntries(conjuntoResources.map(resource => [
      resource, (data[resource] ?? []).filter(row => row.estado === 'ACTIVO'),
    ]));
  const conjuntos = [...(visibleData?.conjuntos ?? [])]
    .sort((a, b) => conjuntoCollator.compare(displayName(a), displayName(b)));
  const conjuntoActivo = conjuntos.find(row => row.id === selected) ?? conjuntos[0];
  const conjuntoId = conjuntoActivo?.id;
  function reload(message: string) {
    setError('');
    setBusy(message);
    setAttempt(previous => previous + 1);
  }

  return <PrimeReactProvider>
    <div className="conjunto-management">
      {section === 'plano' ? <div className="plan-toolbar">
        <h2>Plano del conjunto</h2>
        <Button type="button" className="button session-button" disabled={!!busy}
          onClick={() => reload('Regenerando plano')}>
          <i className="pi pi-refresh" aria-hidden="true" />Regenerar plano
        </Button>
      </div> : <h2>{conjuntoSections[section]}</h2>}
      {error && <div role="alert"><p>{error}</p>{section !== 'plano' && <Button type="button" className="button session-button"
        onClick={() => reload('Cargando información')}><i className="pi pi-refresh" aria-hidden="true" />Reintentar</Button>}</div>}
      {visibleData && (!conjuntoId ? <p>No hay conjuntos disponibles.</p>
        : section === 'actualizar-conjunto' ? <ConjuntoTable resource="conjuntos" rows={conjuntos} onSave={save} />
        : <>
          {conjuntos.length > 1 && <RecordChoice label="Conjunto" rows={conjuntos} selected={conjuntoId} onChange={setSelected} />}
          {section === 'plano' && conjuntoActivo && <ConjuntoPlan key={conjuntoId} conjunto={conjuntoActivo} data={visibleData} />}
          {section === 'inactivos' && <Inactivos key={conjuntoId} conjuntoId={conjuntoId} data={visibleData} />}
          {section === 'gestion-etapas' && <Tabs.Root key={conjuntoId} defaultValue="activas">
            <Tabs.List className="etapas-tabs">
              <Tabs.Tab value="activas" className="etapas-tab"><i className="pi pi-check-circle" aria-hidden="true" /> Activas</Tabs.Tab>
              <Tabs.Tab value="inactivas" className="etapas-tab"><i className="pi pi-ban" aria-hidden="true" /> Inactivas</Tabs.Tab>
            </Tabs.List>
            <Tabs.Panel value="activas"><ConjuntoTable resource="etapas"
              rows={(data?.etapas ?? []).filter(row => row.conjuntoId === conjuntoId && row.estado === 'ACTIVO')}
              context={{ conjuntoId }} onSave={save} /></Tabs.Panel>
            <Tabs.Panel value="inactivas"><ConjuntoTable resource="etapas" title="Etapas inactivas" inactive
              rows={(data?.etapas ?? []).filter(row => row.conjuntoId === conjuntoId && row.estado === 'INACTIVO')}
              context={{ conjuntoId }} onSave={save} /></Tabs.Panel>
          </Tabs.Root>}
          {section === 'gestion-manzanas' && <Manzanas key={conjuntoId} conjuntoId={conjuntoId} data={visibleData} onSave={save} />}
          {(section === 'gestion-viviendas' || section === 'gestion-bloques-torres') &&
            <GestionPorManzana key={conjuntoId} conjuntoId={conjuntoId} data={visibleData} onSave={save}
              edificios={section === 'gestion-bloques-torres'} />}
        </>)}
    </div>
    <ConjuntoProgress message={busy} />
    <Notifications />
  </PrimeReactProvider>;
}
