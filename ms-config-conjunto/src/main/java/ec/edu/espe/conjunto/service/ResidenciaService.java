package ec.edu.espe.conjunto.service;

import ec.edu.espe.conjunto.dto.ResidenciaSolicitudes.*;
import ec.edu.espe.conjunto.entity.*;
import ec.edu.espe.conjunto.enums.*;
import ec.edu.espe.conjunto.exception.ReglaNegocioException;
import jakarta.persistence.EntityManager;
import jakarta.persistence.LockModeType;
import java.math.BigDecimal;
import java.time.Duration;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.ZoneId;
import java.util.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.scheduling.annotation.Scheduled;

@Service
@Transactional
public class ResidenciaService {
    private final EntityManager em;
    private final ResidenciaIntegraciones integraciones;
    public ResidenciaService(EntityManager em, ResidenciaIntegraciones integraciones) { this.em=em; this.integraciones=integraciones; }

    private static void require(boolean condition, String message) { if (!condition) throw new ReglaNegocioException(message); }
    private static final ZoneId ZONA = ZoneId.of("America/Guayaquil");
    private LocalDate today() { return LocalDate.now(ZONA); }
    private LocalDateTime now() { return LocalDateTime.now(ZONA); }
    private UnidadInmobiliaria unidad(UUID id, boolean lock) {
        var u = lock ? em.find(UnidadInmobiliaria.class,id,LockModeType.PESSIMISTIC_WRITE) : em.find(UnidadInmobiliaria.class,id);
        require(u!=null && u.getDeletedAt()==null, "Unidad inmobiliaria no encontrada");
        if(lock) require(u.getEstado()==EstadoRegistro.ACTIVO, "La unidad no está activa");
        return u;
    }
    private <T> List<T> records(Class<T> type, UUID unit) {
        return em.createQuery("select r from "+type.getSimpleName()+" r where r.unidad.id=:unit order by r.fechaInicio desc",type).setParameter("unit",unit).getResultList();
    }
    private static boolean active(BaseEntity r) { return r.getEstado()==EstadoRegistro.ACTIVO && r.getDeletedAt()==null; }
    private static boolean inDate(LocalDate from, LocalDate to, LocalDate date) { return !from.isAfter(date) && (to==null || !to.isBefore(date)); }
    static boolean overlaps(LocalDate a,LocalDate b,LocalDate c,LocalDate d) { return (b==null || !b.isBefore(c)) && (d==null || !d.isBefore(a)); }
    private void validDates(LocalDate from, LocalDate to) { require(!from.isAfter(today()), "La fecha de inicio no puede ser futura"); require(to==null || !to.isBefore(from), "Fecha de fin anterior al inicio"); }
    private <T extends BaseEntity> T associated(Class<T> type,UUID id,List<T> rows) { return rows.stream().filter(r->id.equals(r.getId()) && active(r)).findFirst().orElseThrow(()->new ReglaNegocioException("Registro activo no encontrado en esta unidad")); }
    private List<Titularidad> titulares(UUID u) { return records(Titularidad.class,u).stream().filter(r->active(r)&&inDate(r.getFechaInicio(),r.getFechaFin(),today())).toList(); }
    private List<Ocupacion> ocupantes(UUID u) { return records(Ocupacion.class,u).stream().filter(r->active(r)&&inDate(r.getFechaInicio(),r.getFechaFin(),today())).toList(); }
    private boolean propietario(UUID u, UUID p) { return titulares(u).stream().anyMatch(r->p.equals(r.getPersonaId())); }
    private boolean ocupante(UUID u, UUID p) { return ocupantes(u).stream().anyMatch(r->p.equals(r.getPersonaId())); }
    private void actualizarOcupacion(UnidadInmobiliaria u) { if(u.getEstadoOcupacion()!=EstadoOcupacion.MANTENIMIENTO) u.setEstadoOcupacion(ocupantes(u.getId()).isEmpty()?EstadoOcupacion.DISPONIBLE:EstadoOcupacion.OCUPADA); }
    private Titularidad nuevoTitular(UnidadInmobiliaria u, Propietario p, LocalDate inicio, boolean mandatario) {
        var t=new Titularidad(); t.setUnidad(u); t.setPersonaId(p.usuarioId()); t.setPorcentaje(p.porcentaje()); t.setFechaInicio(inicio); t.setMandatario(mandatario); em.persist(t); return t;
    }
    public void altaTitular(UUID unit, AltaTitular dto) {
        var u=unidad(unit,true); validDates(dto.fechaInicio(),null); var p=dto.propietario(); integraciones.usuarioActivo(p.usuarioId());
        var actuales=records(Titularidad.class,unit).stream().filter(r->active(r)&&overlaps(r.getFechaInicio(),r.getFechaFin(),dto.fechaInicio(),null)).toList();
        require(actuales.stream().noneMatch(r->p.usuarioId().equals(r.getPersonaId())),"El usuario ya tiene una titularidad en fechas coincidentes en esta unidad");
        require(actuales.stream().map(Titularidad::getPorcentaje).reduce(BigDecimal.ZERO,BigDecimal::add).add(p.porcentaje()).compareTo(BigDecimal.valueOf(100))<=0,"Los porcentajes de titularidad no pueden superar el 100 %");
        // Adding another owner is allowed only while configuring incomplete ownership; a complete title is changed through transfer.
        var actualesHoy=titulares(unit); boolean primero=actualesHoy.isEmpty();
        if(!primero && actualesHoy.stream().noneMatch(r->Boolean.TRUE.equals(r.getMandatario()))) actualesHoy.get(0).setMandatario(true);
        integraciones.habilitarPortal(p.usuarioId());
        nuevoTitular(u,p,dto.fechaInicio(),primero);
    }
    public void mandatario(UUID unit, UUID titularId) {
        unidad(unit,true); var titulares=titulares(unit); var t=associated(Titularidad.class,titularId,titulares);
        integraciones.usuarioActivo(t.getPersonaId()); titulares.forEach(r->r.setMandatario(r==t));
    }
    public void transferir(UUID unit, Transferencia dto) {
        var u=unidad(unit,true); var owners=titulares(unit);
        require(!owners.isEmpty(),"No existe titularidad vigente para transferir");
        require(owners.stream().map(Titularidad::getPorcentaje).reduce(BigDecimal.ZERO,BigDecimal::add).compareTo(BigDecimal.valueOf(100))==0,"Complete primero la titularidad vigente al 100 %");
        Set<UUID> ids=new HashSet<>(); BigDecimal total=BigDecimal.ZERO;
        for(var p:dto.propietarios()) { require(ids.add(p.usuarioId()),"Propietario repetido"); total=total.add(p.porcentaje()); integraciones.usuarioActivo(p.usuarioId()); }
        require(total.compareTo(BigDecimal.valueOf(100))==0,"La nueva titularidad debe sumar el 100 %");
        require(ids.contains(dto.mandatarioId()),"El mandatario debe ser uno de los nuevos propietarios");
        require(owners.stream().allMatch(r->r.getFechaInicio().isBefore(today())),"No se puede transferir una titularidad creada hoy; use una fecha posterior");
        require(ocupantes(unit).stream().noneMatch(r->r.getTipoOcupacion()==TipoOcupacion.ARRENDATARIO),"Finalice o regularice el arriendo vigente antes de transferir");
        integraciones.verificarSolvencia(unit);
        for(var p:dto.propietarios()) integraciones.habilitarPortal(p.usuarioId());
        for(var t:owners) { t.setFechaFin(today().minusDays(1)); t.setEstado(EstadoRegistro.INACTIVO); t.setMotivoCierre(dto.motivo()); }
        for(var o:ocupantes(unit)) if(!ids.contains(o.getPersonaId()) || (o.getResponsableExpensasId()!=null&&!ids.contains(o.getResponsableExpensasId()))) cerrarOcupacion(o,dto.motivo());
        for(var v:records(Vehiculo.class,unit)) if(active(v)) cerrarVehiculo(v,"Transferencia de dominio: "+dto.motivo());
        for(var p:dto.propietarios()) nuevoTitular(u,p,today(),p.usuarioId().equals(dto.mandatarioId()));
        actualizarOcupacion(u);
    }
    public void altaOcupacion(UUID unit, AltaOcupacion dto) {
        var u=unidad(unit,true); validDates(dto.fechaInicio(),dto.fechaFin()); integraciones.usuarioActivo(dto.usuarioId());
        require(dto.fechaFin()==null || !dto.fechaFin().isBefore(today()),"Para el alta se requiere una ocupación vigente");
        require(dto.responsableExpensasId()!=null,"Seleccione al responsable de las expensas"); integraciones.usuarioActivo(dto.responsableExpensasId());
        require(dto.responsableExpensasId().equals(dto.usuarioId()) || propietario(unit,dto.responsableExpensasId()),"El responsable de expensas debe ser el ocupante o un propietario vigente");
        var overlaps=records(Ocupacion.class,unit).stream().filter(r->active(r)&&overlaps(r.getFechaInicio(),r.getFechaFin(),dto.fechaInicio(),dto.fechaFin())).toList();
        require(overlaps.stream().noneMatch(r->dto.usuarioId().equals(r.getPersonaId())),"El usuario ya tiene una ocupación en esas fechas");
        if(dto.tipo()==TipoOcupacion.PROPIETARIO_RESIDENTE) { require(propietario(unit,dto.usuarioId()),"El residente debe ser titular vigente"); require(overlaps.stream().noneMatch(r->r.getTipoOcupacion()==TipoOcupacion.ARRENDATARIO),"Existe un arriendo vigente"); }
        if(dto.tipo()==TipoOcupacion.ARRENDATARIO) {
            require(dto.contrato()!=null&&!dto.contrato().isBlank()&&dto.fechaFin()!=null,"El arriendo exige número o referencia de contrato y fecha de fin");
            require(!titulares(unit).isEmpty(),"Registre primero al propietario");
            require(overlaps.stream().noneMatch(r->r.getTipoOcupacion()==TipoOcupacion.ARRENDATARIO||r.getTipoOcupacion()==TipoOcupacion.PROPIETARIO_RESIDENTE),"Existe un arriendo o residencia de propietario vigente");
            integraciones.verificarSolvencia(unit);
        }
        integraciones.habilitarPortal(dto.usuarioId());
        var o=new Ocupacion(); o.setUnidad(u); o.setPersonaId(dto.usuarioId()); o.setTipoOcupacion(dto.tipo()); o.setFechaInicio(dto.fechaInicio()); o.setFechaFin(dto.fechaFin()); o.setContrato(dto.contrato()); o.setResponsableExpensasId(dto.responsableExpensasId()); em.persist(o); em.flush(); actualizarOcupacion(u);
    }
    private void cerrarOcupacion(Ocupacion o,String motivo) {
        LocalDate fin=today(); if(o.getFechaFin()==null||o.getFechaFin().isAfter(fin)) o.setFechaFin(fin);
        o.setEstado(EstadoRegistro.INACTIVO); o.setMotivoCierre(motivo.length()>500?motivo.substring(0,500):motivo);
        for(var v:records(Vehiculo.class,o.getUnidad().getId())) if(active(v)&&v.getPersonaId().equals(o.getPersonaId())) cerrarVehiculo(v,"Fin de ocupación: "+motivo);
    }
    public void finOcupacion(UUID unit, UUID id, Cierre dto) { var u=unidad(unit,true); integraciones.verificarSolvencia(unit); cerrarOcupacion(associated(Ocupacion.class,id,records(Ocupacion.class,unit)),dto.motivo()); actualizarOcupacion(u); }
    private String placa(String raw) { String value=raw.toUpperCase(Locale.ROOT).replaceAll("[^A-Z0-9]",""); require(value.matches("[A-Z0-9]{3,12}"),"Placa inválida"); return value; }
    public void altaVehiculo(UUID unit, AltaVehiculo dto) {
        var u=unidad(unit,true); validDates(dto.fechaInicio(),null); integraciones.usuarioActivo(dto.usuarioId());
        var ocupacion=ocupantes(unit).stream().filter(o->o.getPersonaId().equals(dto.usuarioId())&&(o.getTipoOcupacion()==TipoOcupacion.PROPIETARIO_RESIDENTE||o.getTipoOcupacion()==TipoOcupacion.ARRENDATARIO)).findFirst();
        require(ocupacion.isPresent(),"El vehículo debe pertenecer al propietario residente o arrendatario vigente");
        require(!dto.fechaInicio().isBefore(ocupacion.get().getFechaInicio()),"El vehículo no puede preceder a la ocupación");
        String placa=placa(dto.placa());
        var v=new Vehiculo(); v.setUnidad(u); v.setPersonaId(dto.usuarioId()); v.setPlaca(placa); v.setPlacaActiva(placa); v.setMarca(dto.marca()); v.setColor(dto.color()); v.setTipo(dto.tipo()); v.setFechaInicio(dto.fechaInicio()); em.persist(v); em.flush();
    }
    private void cerrarVehiculo(Vehiculo v,String motivo) { v.setFechaFin(today()); v.setEstado(EstadoRegistro.INACTIVO); v.setPlacaActiva(null); v.setMotivoCierre(motivo.length()>500?motivo.substring(0,500):motivo); }
    public void finVehiculo(UUID unit,UUID id,Cierre dto) { unidad(unit,true); cerrarVehiculo(associated(Vehiculo.class,id,records(Vehiculo.class,unit)),dto.motivo()); }
    public void altaAnexo(UUID unit, AltaAnexo dto) {
        var u=unidad(unit,true); validDates(dto.fechaInicio(),dto.fechaFin()); var anexo=em.find(Anexo.class,dto.anexoId(),LockModeType.PESSIMISTIC_WRITE);
        require(anexo!=null&&active(anexo)&&anexo.getConjunto().getId().equals(u.getConjunto().getId()),"Anexo activo del mismo conjunto requerido");
        var asignaciones=em.createQuery("select a from AsignacionAnexo a where a.anexo.id=:id",AsignacionAnexo.class).setParameter("id",dto.anexoId()).getResultList();
        require(asignaciones.stream().noneMatch(r->active(r)&&overlaps(r.getFechaInicio(),r.getFechaFin(),dto.fechaInicio(),dto.fechaFin())),"Anexo ya asignado en esas fechas");
        var a=new AsignacionAnexo(); a.setUnidad(u); a.setAnexo(anexo); a.setFechaInicio(dto.fechaInicio()); a.setFechaFin(dto.fechaFin()); em.persist(a);
    }
    public void finAnexo(UUID unit,UUID id,Cierre dto) { unidad(unit,true); var a=associated(AsignacionAnexo.class,id,records(AsignacionAnexo.class,unit)); em.lock(a.getAnexo(),LockModeType.PESSIMISTIC_WRITE); if(a.getFechaFin()==null||a.getFechaFin().isAfter(today())) a.setFechaFin(today()); a.setEstado(EstadoRegistro.INACTIVO); a.setMotivoCierre(dto.motivo()); }
    public void altaVisita(UUID unit, AltaVisita dto) {
        var u=unidad(unit,true); require(dto.fechaFin().isAfter(dto.fechaInicio())&&dto.fechaFin().isAfter(now()),"Rango de visita inválido");
        boolean prolongada=Duration.between(dto.fechaInicio(),dto.fechaFin()).compareTo(Duration.ofHours(48))>0;
        require(!prolongada||(dto.autorizacionProlongada()&&dto.motivo()!=null&&!dto.motivo().isBlank()),"Más de 48 horas requiere autorización y motivo");
        require(records(VisitaEstacionamiento.class,unit).stream().noneMatch(v->active(v)&&dto.fechaInicio().isBefore(v.getFechaFin())&&dto.fechaFin().isAfter(v.getFechaInicio())),"Ya existe una visita autorizada para esa vivienda en ese horario");
        var v=new VisitaEstacionamiento(); v.setUnidad(u); v.setPlaca(placa(dto.placa())); v.setVisitante(dto.visitante()); v.setFechaInicio(dto.fechaInicio()); v.setFechaFin(dto.fechaFin()); v.setAutorizacionProlongada(prolongada); v.setMotivo(dto.motivo()); em.persist(v);
    }
    public void finVisita(UUID unit,UUID id,Cierre dto) { unidad(unit,true); var v=associated(VisitaEstacionamiento.class,id,records(VisitaEstacionamiento.class,unit)); v.setEstado(EstadoRegistro.INACTIVO); v.setMotivoCierre(dto.motivo()); }
    private Map<String,Object> row(BaseEntity e,Object... fields) {
        Map<String,Object> m=new LinkedHashMap<>(); m.put("id",e.getId()); m.put("estado",e.getEstado()); m.put("fechaRegistro",e.getCreatedAt()); m.put("responsable",e.getUpdatedBy()==null?e.getCreatedBy():e.getUpdatedBy());
        for(int i=0;i<fields.length;i+=2) m.put((String)fields[i],fields[i+1]); return m;
    }
    @Transactional(readOnly=true)
    public Map<String,Object> historial(UUID unit) {
        var u=unidad(unit,false);
        var t=records(Titularidad.class,unit).stream().map(r->row(r,"usuarioId",r.getPersonaId(),"porcentaje",r.getPorcentaje(),"mandatario",Boolean.TRUE.equals(r.getMandatario()),"fechaInicio",r.getFechaInicio(),"fechaFin",r.getFechaFin(),"motivoCierre",r.getMotivoCierre(),"vigente",active(r)&&inDate(r.getFechaInicio(),r.getFechaFin(),today()))).toList();
        var o=records(Ocupacion.class,unit).stream().map(r->row(r,"usuarioId",r.getPersonaId(),"tipo",r.getTipoOcupacion(),"contrato",r.getContrato(),"responsableExpensasId",r.getResponsableExpensasId(),"fechaInicio",r.getFechaInicio(),"fechaFin",r.getFechaFin(),"motivoCierre",r.getMotivoCierre(),"vigente",active(r)&&inDate(r.getFechaInicio(),r.getFechaFin(),today()))).toList();
        var a=records(AsignacionAnexo.class,unit).stream().map(r->row(r,"anexoId",r.getAnexo().getId(),"anexo",r.getAnexo().getCodigo(),"tipo",r.getAnexo().getTipoAnexo(),"fechaInicio",r.getFechaInicio(),"fechaFin",r.getFechaFin(),"motivoCierre",r.getMotivoCierre(),"vigente",active(r)&&inDate(r.getFechaInicio(),r.getFechaFin(),today()))).toList();
        var v=records(Vehiculo.class,unit).stream().map(r->row(r,"usuarioId",r.getPersonaId(),"placa",r.getPlaca(),"marca",r.getMarca(),"color",r.getColor(),"tipo",r.getTipo(),"fechaInicio",r.getFechaInicio(),"fechaFin",r.getFechaFin(),"motivoCierre",r.getMotivoCierre(),"vigente",active(r))).toList();
        var visitas=records(VisitaEstacionamiento.class,unit).stream().map(r->row(r,"placa",r.getPlaca(),"visitante",r.getVisitante(),"fechaInicio",r.getFechaInicio(),"fechaFin",r.getFechaFin(),"autorizacionProlongada",r.isAutorizacionProlongada(),"motivo",r.getMotivo(),"motivoCierre",r.getMotivoCierre(),"vigente",active(r)&&r.getFechaFin().isAfter(now()))).toList();
        var propietarios=titulares(unit); var porcentaje=propietarios.stream().map(Titularidad::getPorcentaje).reduce(BigDecimal.ZERO,BigDecimal::add);
        String estado=ocupantes(unit).stream().anyMatch(r->r.getTipoOcupacion()==TipoOcupacion.ARRENDATARIO)?"ARRENDADA":ocupantes(unit).isEmpty()?"DESOCUPADA":"OCUPADA";
        return Map.of("unidadId",unit,"estadoOcupacion",estado,"porcentajeTitularidad",porcentaje,"titulares",t,"ocupaciones",o,"anexos",a,"vehiculos",v,"visitas",visitas);
    }

    // Expirar un contrato no elimina la cuenta ni la deuda: únicamente cierra el derecho de ocupación y vehículos.
    @Scheduled(cron="0 5 * * * *",zone="America/Guayaquil")
    public void vencerOcupaciones() {
        var units=em.createQuery("select distinct o.unidad.id from Ocupacion o where o.estado=:estado and o.deletedAt is null and o.fechaFin < :hoy",UUID.class)
                .setParameter("estado",EstadoRegistro.ACTIVO).setParameter("hoy",today()).getResultList();
        for(UUID id:units) {
            var u=em.find(UnidadInmobiliaria.class,id,LockModeType.PESSIMISTIC_WRITE);
            if(u==null) continue;
            for(var o:records(Ocupacion.class,id)) if(active(o)&&o.getFechaFin()!=null&&o.getFechaFin().isBefore(today())) {
                o.setEstado(EstadoRegistro.INACTIVO); o.setMotivoCierre("Vencimiento automático de la ocupación");
                for(var v:records(Vehiculo.class,id)) if(active(v)&&v.getPersonaId().equals(o.getPersonaId())&&v.getFechaInicio().compareTo(o.getFechaFin())<=0) { v.setEstado(EstadoRegistro.INACTIVO); v.setFechaFin(o.getFechaFin()); v.setPlacaActiva(null); v.setMotivoCierre("Vencimiento automático de la ocupación"); }
            }
            actualizarOcupacion(u);
        }
    }
}
