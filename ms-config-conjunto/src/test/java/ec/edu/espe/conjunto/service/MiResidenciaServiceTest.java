package ec.edu.espe.conjunto.service;

import ec.edu.espe.conjunto.entity.*;
import ec.edu.espe.conjunto.enums.*;
import jakarta.persistence.EntityManager;
import jakarta.persistence.TypedQuery;
import java.lang.reflect.Proxy;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.*;
import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;

class MiResidenciaServiceTest {
    @Test void noExponeOtrasViviendasNiCopropietariosNiVehiculosAjeno() {
        UUID propio=UUID.randomUUID(), ajeno=UUID.randomUUID();
        var c=new ConjuntoHabitacional();c.setNombre("DEMO");
        var u=unidad(c,"A-01"); var otra=unidad(c,"B-01");
        u.getTitularidades().add(titular(u,propio,60));u.getTitularidades().add(titular(u,ajeno,40));otra.getTitularidades().add(titular(otra,ajeno,100));
        var ocupacion=new Ocupacion();ocupacion.setUnidad(u);ocupacion.setPersonaId(ajeno);ocupacion.setTipoOcupacion(TipoOcupacion.ARRENDATARIO);ocupacion.setFechaInicio(LocalDate.now().minusDays(10));ocupacion.setContrato("CONTRATO-PRIVADO");u.getOcupaciones().add(ocupacion);
        var v1=vehiculo(u,propio,"PROPIO"); var v2=vehiculo(u,ajeno,"AJENO");
        List<UUID> usuariosConsultados=new ArrayList<>();
        EntityManager em=(EntityManager)Proxy.newProxyInstance(getClass().getClassLoader(),new Class<?>[]{EntityManager.class},(proxy,m,args)->{
            if(!m.getName().equals("createQuery"))throw new UnsupportedOperationException(m.getName());
            if(args[1]==UnidadInmobiliaria.class)assertTrue(((String)args[0]).contains("personaId=:usuario"));
            return Proxy.newProxyInstance(getClass().getClassLoader(),new Class<?>[]{TypedQuery.class},(q,method,parameters)->switch(method.getName()){
                case "setParameter" -> {if(parameters[0].equals("usuario"))usuariosConsultados.add((UUID)parameters[1]);yield q;}
                // Intentionally return another unit and vehicle to exercise defensive projection filtering.
                case "getResultList" -> args[1]==UnidadInmobiliaria.class?List.of(u,otra):List.of(v1,v2);
                case "getSingleResult" -> 0L;
                default -> throw new UnsupportedOperationException(method.getName());
            });
        });
        var resultado=new MiResidenciaService(em).consultar(propio);
        assertEquals(1,resultado.size());assertEquals("A-01",resultado.get(0).codigo());assertEquals(1,resultado.get(0).titularidades().size());assertEquals(BigDecimal.valueOf(60),resultado.get(0).titularidades().get(0).porcentaje());assertTrue(resultado.get(0).ocupaciones().isEmpty());assertEquals(1,resultado.get(0).vehiculos().size());assertEquals("PROPIO",resultado.get(0).vehiculos().get(0).placa());assertTrue(usuariosConsultados.stream().allMatch(propio::equals));
    }
    @Test void excluyeRelacionesVencidasEInactivas(){var t=new Titularidad();var hoy=LocalDate.of(2026,12,17);assertFalse(MiResidenciaService.vigente(t,hoy.minusDays(5),hoy.minusDays(1),hoy));t.setEstado(EstadoRegistro.INACTIVO);assertFalse(MiResidenciaService.vigente(t,hoy.minusDays(5),null,hoy));}
    private UnidadInmobiliaria unidad(ConjuntoHabitacional c,String codigo){var u=new UnidadInmobiliaria();u.setId(UUID.randomUUID());u.setConjunto(c);u.setCodigo(codigo);u.setTipoUnidad(TipoUnidad.CASA);return u;}
    private Titularidad titular(UnidadInmobiliaria u,UUID id,int pct){var t=new Titularidad();t.setUnidad(u);t.setPersonaId(id);t.setPorcentaje(BigDecimal.valueOf(pct));t.setFechaInicio(LocalDate.now().minusDays(10));return t;}
    private Vehiculo vehiculo(UnidadInmobiliaria u,UUID id,String placa){var v=new Vehiculo();v.setUnidad(u);v.setPersonaId(id);v.setPlaca(placa);v.setFechaInicio(LocalDate.now().minusDays(10));return v;}
}
