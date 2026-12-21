package ec.edu.espe.conjunto.service;

import ec.edu.espe.conjunto.dto.ResidenciaSolicitudes.*;
import ec.edu.espe.conjunto.entity.*;
import ec.edu.espe.conjunto.enums.EstadoRegistro;
import ec.edu.espe.conjunto.exception.ReglaNegocioException;
import jakarta.persistence.EntityManager;
import jakarta.persistence.TypedQuery;
import java.lang.reflect.Proxy;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.Map;
import java.util.UUID;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;

class ResidenciaServiceTest {
    EntityManager em; ResidenciaIntegraciones integraciones; ResidenciaService service;
    UUID unit=UUID.randomUUID(), usuario=UUID.randomUUID(); UnidadInmobiliaria vivienda;
    final List<Object> persisted=new ArrayList<>();
    final Map<Class<?>,List<?>> data=new HashMap<>();
    boolean solvencia=true;
    @BeforeEach void setup() {
        vivienda=new UnidadInmobiliaria(); vivienda.setId(unit);
        // Minimal deterministic persistence double; no database or JVM instrumentation required.
        em=(EntityManager)Proxy.newProxyInstance(getClass().getClassLoader(),new Class<?>[]{EntityManager.class},(proxy,method,args)->switch(method.getName()) {
            case "find" -> vivienda;
            case "persist" -> { persisted.add(args[0]); yield null; }
            case "flush" -> null;
            case "createQuery" -> Proxy.newProxyInstance(getClass().getClassLoader(),new Class<?>[]{TypedQuery.class},(q,m,a)->switch(m.getName()) { case "setParameter" -> q; case "getResultList" -> data.getOrDefault((Class<?>)args[1],List.of()); default -> throw new UnsupportedOperationException(m.getName()); });
            default -> throw new UnsupportedOperationException(method.getName());
        });
        integraciones=new ResidenciaIntegraciones("http://localhost:3001/api/v1/auth/me", "", null) {
            @Override public void usuarioActivo(UUID id) {}
            @Override public void habilitarPortal(UUID id) {}
            @Override public void verificarSolvencia(UUID id) { if(!solvencia) throw new ReglaNegocioException("Saldo pendiente"); }
        };
        service=new ResidenciaService(em,integraciones);
    }
    <T> void rows(Class<T> type,List<T> values) { data.put(type,values); }
    Titularidad titular(BigDecimal pct) {
        var t=new Titularidad(); t.setId(UUID.randomUUID()); t.setUnidad(vivienda); t.setPersonaId(usuario); t.setPorcentaje(pct); t.setFechaInicio(LocalDate.now().minusDays(4)); t.setMandatario(true); return t;
    }
    @Test void rangosInclusivos() { LocalDate d=LocalDate.of(2026,12,17); assertTrue(ResidenciaService.overlaps(d,d.plusDays(5),d.plusDays(5),null)); assertFalse(ResidenciaService.overlaps(d,d.plusDays(5),d.plusDays(6),null)); }
    @Test void prohíbeTitularidadSuperiorAlCien() { rows(Titularidad.class,List.of(titular(BigDecimal.valueOf(80)))); var p=new Propietario(UUID.randomUUID(),BigDecimal.valueOf(30)); assertThrows(ReglaNegocioException.class,()->service.altaTitular(unit,new AltaTitular(p,LocalDate.now().minusDays(1)))); assertTrue(persisted.isEmpty()); }
    @Test void primerTitularSeVuelveMandatario() { rows(Titularidad.class,List.of()); service.altaTitular(unit,new AltaTitular(new Propietario(usuario,BigDecimal.valueOf(100)),LocalDate.now().minusDays(1))); assertEquals(1,persisted.size()); var t=assertInstanceOf(Titularidad.class,persisted.get(0)); assertTrue(t.getMandatario()); assertEquals(usuario,t.getPersonaId()); }
    @Test void bloqueaTransferenciaSinSolvencia() {
        var antiguo=titular(BigDecimal.valueOf(100)); rows(Titularidad.class,List.of(antiguo)); rows(Ocupacion.class,List.of());
        UUID nuevo=UUID.randomUUID(); solvencia=false;
        assertThrows(ReglaNegocioException.class,()->service.transferir(unit,new Transferencia(List.of(new Propietario(nuevo,BigDecimal.valueOf(100))),nuevo,"Venta")));
        assertEquals(EstadoRegistro.ACTIVO,antiguo.getEstado()); assertNull(antiguo.getFechaFin()); assertTrue(persisted.isEmpty());
    }
    @Test void bloqueaVisitaProlongadaSinPermiso() {
        LocalDateTime inicio=LocalDateTime.now().plusDays(1);
        var dto=new AltaVisita("ABC1234","Visitante",inicio,inicio.plusHours(49),false,null);
        assertThrows(ReglaNegocioException.class,()->service.altaVisita(unit,dto)); assertTrue(persisted.isEmpty());
    }
    @Test void transferenciaSolventeConservaTitularAnterior() {
        var antiguo=titular(BigDecimal.valueOf(100)); rows(Titularidad.class,List.of(antiguo)); rows(Ocupacion.class,List.of());
        UUID nuevo=UUID.randomUUID(); service.transferir(unit,new Transferencia(List.of(new Propietario(nuevo,BigDecimal.valueOf(100))),nuevo,"Venta"));
        assertEquals(EstadoRegistro.INACTIVO,antiguo.getEstado()); assertNotNull(antiguo.getFechaFin()); assertEquals("Venta",antiguo.getMotivoCierre());
        assertEquals(1,persisted.size()); var t=assertInstanceOf(Titularidad.class,persisted.get(0)); assertEquals(nuevo,t.getPersonaId()); assertTrue(t.getMandatario());
    }
    @Test void bloqueaVisitaEnHorarioOcupado() {
        LocalDateTime inicio=LocalDateTime.now().plusDays(1); var visita=new VisitaEstacionamiento(); visita.setUnidad(vivienda); visita.setFechaInicio(inicio); visita.setFechaFin(inicio.plusHours(10)); rows(VisitaEstacionamiento.class,List.of(visita));
        assertThrows(ReglaNegocioException.class,()->service.altaVisita(unit,new AltaVisita("ABC1234","Visitante",inicio.plusHours(2),inicio.plusHours(3),false,null))); assertTrue(persisted.isEmpty());
    }
    @Test void bloqueaCuandoServicioFinancieroNoConfigurado() { var integracion=new ResidenciaIntegraciones("http://localhost:3001/api/v1/auth/me","",null); assertThrows(ReglaNegocioException.class,()->integracion.verificarSolvencia(unit)); }
}
