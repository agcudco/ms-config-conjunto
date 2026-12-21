package ec.edu.espe.conjunto.config;

import ec.edu.espe.conjunto.entity.*;
import ec.edu.espe.conjunto.enums.*;
import ec.edu.espe.conjunto.repository.ConjuntoHabitacionalRepository;
import jakarta.persistence.EntityManager;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.ZoneId;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

/** Opt-in fixture, entirely isolated from real sets. Requires the matching demo identity seed first. */
@Component @RequiredArgsConstructor @org.springframework.core.annotation.Order(10)
@ConditionalOnProperty(name="app.seed.demo.enabled",havingValue="true")
public class DemoResidenciaSeeder implements ApplicationRunner {
    private static final String CODE="DEMO-ARUPOS";
    private static final UUID PROPIETARIO=UUID.fromString("de000000-0000-4000-8000-000000000001");
    private static final UUID COPROPIETARIO=UUID.fromString("de000000-0000-4000-8000-000000000002");
    private static final UUID ARRENDATARIO=UUID.fromString("de000000-0000-4000-8000-000000000003");
    private static final UUID RESIDENTE=UUID.fromString("de000000-0000-4000-8000-000000000004");
    private static final UUID GESTOR=UUID.fromString("de000000-0000-4000-8000-000000000005");
    private final ConjuntoHabitacionalRepository conjuntos;
    private final EntityManager em;
    private final ZoneId zone=ZoneId.of("America/Guayaquil");

    @Override @Transactional
    public void run(ApplicationArguments args) {
        // Never overwrite existing records or create another copy on rerun.
        if(conjuntos.existsByCodigoIgnoreCase(CODE)) return;
        LocalDate hoy=LocalDate.now(zone), inicio=hoy.minusMonths(3);
        var c=new ConjuntoHabitacional();c.setCodigo(CODE);c.setNombre("Los Arupos · Demostración");c.setDescripcion("Conjunto ficticio de prueba, no usar como registro real");c.setDireccion("Quito, Ecuador (ubicación ilustrativa)");c.setCategoriaProyecto(CategoriaProyecto.CONJUNTO);c.setTipoProyecto(TipoProyecto.MIXTO);persist(c);
        var e1=etapa(c,"ETP-001","Etapa 1");var e2=etapa(c,"ETP-002","Etapa 2");
        var a=manzana(c,e1,"A","Manzana A · Viviendas");var b=manzana(c,e1,"B","Manzana B · Viviendas");var d=manzana(c,e2,"C","Manzana C · Edificios");
        var u1=unidad(c,a,null,"A-01",TipoUnidad.CASA,120);var u2=unidad(c,a,null,"A-02",TipoUnidad.CASA,125);var u3=unidad(c,a,null,"A-03",TipoUnidad.CASA,110);var u4=unidad(c,b,null,"B-01",TipoUnidad.CASA,140);
        var bl=edificio(c,d,"BL-A","Bloque A",TipoBloque.BLOQUE);var tr=edificio(c,d,"TR-B","Torre B",TipoBloque.TORRE);
        UnidadInmobiliaria depto=null;
        for(int i=1;i<=3;i++) {var next=unidad(c,null,piso(bl,i),"BL-A-"+(i*100+1),TipoUnidad.DEPARTAMENTO,85);if(i==1)depto=next;unidad(c,null,piso(tr,i),"TR-B-"+(i*100+1),TipoUnidad.DEPARTAMENTO,95);}
        area(c,"AC-01","Casa club",TipoAreaComun.CASA_CLUB,60);area(c,"AC-02","Piscina",TipoAreaComun.PISCINA,25);area(c,"AC-03","Parque central",TipoAreaComun.PARQUE,80);area(c,"AC-04","Gimnasio",TipoAreaComun.GIMNASIO,18);area(c,"AC-05","Salón comunal",TipoAreaComun.SALON_COMUNAL,45);
        titular(u1,PROPIETARIO,100,true,inicio,null);ocupacion(u1,PROPIETARIO,TipoOcupacion.PROPIETARIO_RESIDENTE,PROPIETARIO,inicio,null,null);vehiculo(u1,PROPIETARIO,"DEMO001","Toyota","Blanco",inicio,null);asignar(u1,anexo(c,"PRQ-01",TipoAnexo.PARQUEADERO),inicio);asignar(u1,anexo(c,"BOD-01",TipoAnexo.BODEGA),inicio);
        titular(u2,PROPIETARIO,50,false,inicio,null);titular(u2,COPROPIETARIO,50,true,inicio,null);ocupacion(u2,COPROPIETARIO,TipoOcupacion.PROPIETARIO_RESIDENTE,COPROPIETARIO,inicio,null,null);vehiculo(u2,COPROPIETARIO,"DEMO002","Kia","Azul",inicio,null);asignar(u2,anexo(c,"PRQ-02",TipoAnexo.PARQUEADERO),inicio);
        titular(u3,PROPIETARIO,100,true,inicio,null);ocupacion(u3,ARRENDATARIO,TipoOcupacion.ARRENDATARIO,ARRENDATARIO,inicio,hoy.plusMonths(9),"CONTRATO-DEMO-001");vehiculo(u3,ARRENDATARIO,"DEMO003","Chevrolet","Gris",inicio,null);asignar(u3,anexo(c,"PRQ-03",TipoAnexo.PARQUEADERO),inicio);
        titular(u4,RESIDENTE,100,true,inicio,null);ocupacion(u4,RESIDENTE,TipoOcupacion.PROPIETARIO_RESIDENTE,RESIDENTE,inicio,null,null);vehiculo(u4,RESIDENTE,"DEMO004","Hyundai","Rojo",inicio,null);asignar(u4,anexo(c,"PRQ-04",TipoAnexo.PARQUEADERO),inicio);
        titular(depto,RESIDENTE,100,true,inicio,null);asignar(depto,anexo(c,"BOD-02",TipoAnexo.BODEGA),inicio);anexo(c,"PRQ-05",TipoAnexo.PARQUEADERO);
        // Historical records show how deactivation preserves the original link and dates.
        titular(u4,PROPIETARIO,100,true,hoy.minusYears(2),inicio.minusDays(1));ocupacion(u4,PROPIETARIO,TipoOcupacion.PROPIETARIO_RESIDENTE,PROPIETARIO,hoy.minusYears(2),inicio.minusDays(1),null);vehiculo(u1,PROPIETARIO,"DEMO009","Renault","Negro",hoy.minusYears(1),inicio.minusDays(1));
        var visit=new VisitaEstacionamiento();visit.setUnidad(u1);visit.setPlaca("VIS001");visit.setVisitante("Visita ficticia");visit.setFechaInicio(LocalDateTime.now(zone).plusDays(1));visit.setFechaFin(visit.getFechaInicio().plusHours(3));visit.setMotivo("Visita de prueba");persist(visit);
        var extended=new VisitaEstacionamiento();extended.setUnidad(u2);extended.setPlaca("VIS002");extended.setVisitante("Visita autorizada ficticia");extended.setFechaInicio(LocalDateTime.now(zone).plusDays(2));extended.setFechaFin(extended.getFechaInicio().plusHours(54));extended.setAutorizacionProlongada(true);extended.setMotivo("Autorización extendida exclusivamente de demostración");persist(extended);
        em.flush();
    }
    private void persist(BaseEntity e){e.setCreatedBy(GESTOR);em.persist(e);}
    private Etapa etapa(ConjuntoHabitacional c,String code,String name){var e=new Etapa();e.setConjunto(c);e.setCodigo(code);e.setNombre(name);persist(e);return e;}
    private Manzana manzana(ConjuntoHabitacional c,Etapa e,String code,String name){var m=new Manzana();m.setConjunto(c);m.setEtapa(e);m.setCodigo(code);m.setNombre(name);persist(m);return m;}
    private Bloque edificio(ConjuntoHabitacional c,Manzana m,String code,String name,TipoBloque type){var b=new Bloque();b.setConjunto(c);b.setManzana(m);b.setCodigo(code);b.setNombre(name);b.setTipoBloque(type);persist(b);return b;}
    private Piso piso(Bloque b,int n){var p=new Piso();p.setBloque(b);p.setNumeroNivel(n);p.setCodigo("P"+n);persist(p);return p;}
    private UnidadInmobiliaria unidad(ConjuntoHabitacional c,Manzana m,Piso p,String code,TipoUnidad type,int area){var u=new UnidadInmobiliaria();u.setConjunto(c);u.setManzana(m);u.setPiso(p);u.setCodigo(code);u.setTipoUnidad(type);u.setAreaM2(BigDecimal.valueOf(area));u.setAlicuotaPct(BigDecimal.TEN);persist(u);return u;}
    private void area(ConjuntoHabitacional c,String code,String name,TipoAreaComun type,int capacity){var a=new AreaComun();a.setConjunto(c);a.setCodigo(code);a.setNombre(name);a.setTipoArea(type);a.setCapacidadPersonas(capacity);persist(a);}
    private Anexo anexo(ConjuntoHabitacional c,String code,TipoAnexo type){var a=new Anexo();a.setConjunto(c);a.setCodigo(code);a.setTipoAnexo(type);persist(a);return a;}
    private void asignar(UnidadInmobiliaria u,Anexo a,LocalDate from){var r=new AsignacionAnexo();r.setUnidad(u);r.setAnexo(a);r.setFechaInicio(from);persist(r);}
    private void titular(UnidadInmobiliaria u,UUID id,int pct,boolean mandatario,LocalDate from,LocalDate to){var t=new Titularidad();t.setUnidad(u);t.setPersonaId(id);t.setPorcentaje(BigDecimal.valueOf(pct));t.setMandatario(mandatario);t.setFechaInicio(from);t.setFechaFin(to);if(to!=null){t.setEstado(EstadoRegistro.INACTIVO);t.setMotivoCierre("Transferencia histórica ficticia");}persist(t);}
    private void ocupacion(UnidadInmobiliaria u,UUID id,TipoOcupacion type,UUID payer,LocalDate from,LocalDate to,String contract){var o=new Ocupacion();o.setUnidad(u);o.setPersonaId(id);o.setTipoOcupacion(type);o.setResponsableExpensasId(payer);o.setFechaInicio(from);o.setFechaFin(to);o.setContrato(contract);if(to!=null&&to.isBefore(LocalDate.now(zone))){o.setEstado(EstadoRegistro.INACTIVO);o.setMotivoCierre("Ocupación histórica ficticia");}else u.setEstadoOcupacion(EstadoOcupacion.OCUPADA);persist(o);}
    private void vehiculo(UnidadInmobiliaria u,UUID id,String plate,String brand,String color,LocalDate from,LocalDate to){var v=new Vehiculo();v.setUnidad(u);v.setPersonaId(id);v.setPlaca(plate);v.setMarca(brand);v.setColor(color);v.setTipo("AUTOMÓVIL");v.setFechaInicio(from);v.setFechaFin(to);if(to==null)v.setPlacaActiva(plate);else{v.setEstado(EstadoRegistro.INACTIVO);v.setMotivoCierre("Vehículo histórico ficticio");}persist(v);}
}
