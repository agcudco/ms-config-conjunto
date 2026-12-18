package ec.edu.espe.conjunto.service;

import ec.edu.espe.conjunto.entity.*;
import ec.edu.espe.conjunto.enums.EstadoRegistro;
import jakarta.persistence.EntityManager;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.ZoneId;
import java.util.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional(readOnly=true)
public class MiResidenciaService {
    private final EntityManager em;
    private static final ZoneId ZONA=ZoneId.of("America/Guayaquil");
    public MiResidenciaService(EntityManager em) { this.em=em; }

    public List<UnidadVista> consultar(UUID usuarioId) {
        LocalDate hoy=LocalDate.now(ZONA);
        var unidades=em.createQuery("""
            select u from UnidadInmobiliaria u where u.estado=:activo and u.deletedAt is null
            and u.conjunto.estado=:activo and u.conjunto.deletedAt is null and (
              exists(select t.id from Titularidad t where t.unidad=u and t.personaId=:usuario and t.estado=:activo and t.deletedAt is null and t.fechaInicio<=:hoy and (t.fechaFin is null or t.fechaFin>=:hoy))
              or exists(select o.id from Ocupacion o where o.unidad=u and o.personaId=:usuario and o.estado=:activo and o.deletedAt is null and o.fechaInicio<=:hoy and (o.fechaFin is null or o.fechaFin>=:hoy)))
            order by u.conjunto.nombre,u.codigo
            """,UnidadInmobiliaria.class).setParameter("usuario",usuarioId).setParameter("activo",EstadoRegistro.ACTIVO).setParameter("hoy",hoy).getResultList();
        var v = new ArrayList<UnidadVista>();
        for(var u:unidades) {
            var titulares=u.getTitularidades().stream().filter(t->usuarioId.equals(t.getPersonaId())&&vigente(t,t.getFechaInicio(),t.getFechaFin(),hoy)).map(t->new TitularVista(t.getPorcentaje(),Boolean.TRUE.equals(t.getMandatario()),t.getFechaInicio(),t.getFechaFin())).toList();
            var ocupaciones=u.getOcupaciones().stream().filter(o->usuarioId.equals(o.getPersonaId())&&vigente(o,o.getFechaInicio(),o.getFechaFin(),hoy)).map(o->new OcupacionVista(o.getTipoOcupacion().name(),o.getFechaInicio(),o.getFechaFin(),o.getContrato(),usuarioId.equals(o.getResponsableExpensasId()))).toList();
            // Defense in depth: do not return a unit unless at least one current relationship belongs to this identity.
            if(titulares.isEmpty()&&ocupaciones.isEmpty()) continue;
            var anexos=u.getAsignacionesAnexos().stream().filter(a->vigente(a,a.getFechaInicio(),a.getFechaFin(),hoy)&&a.getAnexo().getDeletedAt()==null&&a.getAnexo().getEstado()==EstadoRegistro.ACTIVO).map(a->new AnexoVista(a.getAnexo().getCodigo(),a.getAnexo().getTipoAnexo().name(),a.getFechaInicio(),a.getFechaFin())).toList();
            var vehiculos=em.createQuery("select v from Vehiculo v where v.unidad.id=:unidad and v.personaId=:usuario and v.deletedAt is null order by v.fechaInicio desc",Vehiculo.class).setParameter("unidad",u.getId()).setParameter("usuario",usuarioId).getResultList().stream().filter(r->usuarioId.equals(r.getPersonaId())).map(r->new VehiculoVista(r.getPlaca(),r.getMarca(),r.getColor(),r.getTipo(),r.getFechaInicio(),r.getFechaFin(),vigente(r,r.getFechaInicio(),r.getFechaFin(),hoy))).toList();
            long visitas=em.createQuery("select count(v) from VisitaEstacionamiento v where v.unidad.id=:unidad and v.estado=:activo and v.deletedAt is null and v.fechaFin>=:ahora",Long.class).setParameter("unidad",u.getId()).setParameter("activo",EstadoRegistro.ACTIVO).setParameter("ahora",LocalDateTime.now(ZONA)).getSingleResult();
            var piso=u.getPiso(); var bloque=u.getBloque()!=null?u.getBloque():piso==null?null:piso.getBloque();
            var manzana=u.getManzana()!=null?u.getManzana():bloque==null?null:bloque.getManzana();
            var etapa=u.getEtapa()!=null?u.getEtapa():manzana!=null?manzana.getEtapa():bloque==null?null:bloque.getEtapa();
            String ocupacion=u.getOcupaciones().stream().anyMatch(o->vigente(o,o.getFechaInicio(),o.getFechaFin(),hoy)&&o.getTipoOcupacion().name().equals("ARRENDATARIO"))?"ARRENDADA":u.getOcupaciones().stream().anyMatch(o->vigente(o,o.getFechaInicio(),o.getFechaFin(),hoy))?"OCUPADA":"DESOCUPADA";
            v.add(new UnidadVista(u.getId(),u.getCodigo(),u.getConjunto().getNombre(),u.getConjunto().getDireccion(),etapa==null?null:etapa.getNombre(),manzana==null?null:manzana.getNombre(),bloque==null?null:bloque.getNombre(),piso==null?null:piso.getNumeroNivel(),u.getTipoUnidad().name(),u.getAreaM2(),u.getAlicuotaPct(),ocupacion,titulares,ocupaciones,anexos,vehiculos,visitas));
        }
        return v;
    }

    static boolean vigente(BaseEntity e,LocalDate inicio,LocalDate fin,LocalDate hoy) { return e.getEstado()==EstadoRegistro.ACTIVO&&e.getDeletedAt()==null&&inicio!=null&&!inicio.isAfter(hoy)&&(fin==null||!fin.isBefore(hoy)); }
    public record UnidadVista(UUID id,String codigo,String conjunto,String direccion,String etapa,String manzana,String bloque,Integer piso,String tipo,BigDecimal areaM2,BigDecimal alicuotaPct,String estadoOcupacion,List<TitularVista> titularidades,List<OcupacionVista> ocupaciones,List<AnexoVista> anexos,List<VehiculoVista> vehiculos,long visitasAutorizadas) {}
    public record TitularVista(BigDecimal porcentaje,boolean mandatario,LocalDate fechaInicio,LocalDate fechaFin) {}
    public record OcupacionVista(String tipo,LocalDate fechaInicio,LocalDate fechaFin,String contrato,boolean responsableExpensas) {}
    public record AnexoVista(String codigo,String tipo,LocalDate fechaInicio,LocalDate fechaFin) {}
    public record VehiculoVista(String placa,String marca,String color,String tipo,LocalDate fechaInicio,LocalDate fechaFin,boolean vigente) {}
}
