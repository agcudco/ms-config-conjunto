package ec.edu.espe.conjunto.finanzas;
import static org.junit.jupiter.api.Assertions.*;
import static ec.edu.espe.conjunto.finanzas.FinanzasService.*;
import ec.edu.espe.conjunto.entity.*;
import ec.edu.espe.conjunto.exception.ReglaNegocioException;
import jakarta.persistence.*;
import java.lang.reflect.*;
import java.math.BigDecimal;
import java.time.*;
import java.util.*;
import org.junit.jupiter.api.*;
class FinanzasServiceTest {
 final Map<Class<?>,List<BaseEntity>> data=new HashMap<>();
 final UUID owner=UUID.randomUUID(), other=UUID.randomUUID(), admin=UUID.randomUUID();
 ConjuntoHabitacional c; UnidadInmobiliaria u,v; FinanzasService s;
 static BigDecimal n(String s){return new BigDecimal(s);}
 <T extends BaseEntity>T persist(T r){if(r.getId()==null)r.setId(UUID.randomUUID());data.computeIfAbsent(r.getClass(),k->new ArrayList<>()).add(r);return r;}
 @BeforeEach void setup(){
   c=new ConjuntoHabitacional();c.setNombre("DEMO");persist(c);
   u=unit("A",owner);v=unit("B",other);
   EntityManager em=(EntityManager)Proxy.newProxyInstance(getClass().getClassLoader(),new Class<?>[]{EntityManager.class},(p,m,a)->switch(m.getName()){
     case "find" -> data.getOrDefault((Class<?>)a[0],List.of()).stream().filter(x->x.getId().equals(a[1])).findFirst().orElse(null);
     case "persist" -> {persist((BaseEntity)a[0]);yield null;}
     case "lock","refresh","flush" -> null;
     case "createQuery" -> query((String)a[0],(Class<?>)a[1]);
     default -> throw new UnsupportedOperationException(m.getName());
   });s=new FinanzasService(em);
 }
 private Object query(String jpql,Class<?> type){Map<String,Object> params=new HashMap<>();return Proxy.newProxyInstance(getClass().getClassLoader(),new Class<?>[]{TypedQuery.class},(q,m,a)->switch(m.getName()){
   case "setParameter" -> {params.put((String)a[0],a[1]);yield q;}
   case "getResultList" -> data.getOrDefault(type,List.of()).stream().filter(x->{if(!params.containsKey("id"))return true;try{if(x instanceof UnidadInmobiliaria unit)return unit.getConjunto().getId().equals(params.get("id"));String field=jpql.substring(jpql.indexOf("r.")+2,jpql.indexOf("=:id"));if(field.contains(" where "))field=jpql.substring(jpql.indexOf("where r.")+8,jpql.indexOf("=:id"));return Objects.equals(type.getField(field).get(x),params.get("id"));}catch(Exception e){throw new IllegalStateException(jpql,e);}}).toList();
   default -> throw new UnsupportedOperationException(m.getName());
 });}
 private UnidadInmobiliaria unit(String code,UUID who){var x=new UnidadInmobiliaria();x.setCodigo(code);x.setConjunto(c);x.setAlicuotaPct(n("50"));persist(x);var t=new Titularidad();t.setUnidad(x);t.setPersonaId(who);t.setFechaInicio(hoy().minusYears(1));x.getTitularidades().add(t);return x;}
 private void generate(){var r=s.rubro(c.getId(),new RubroDto("E1","Vigilancia","EGRESO",null));s.registrarPresupuesto(c.getId(),new PresupuestoDto(hoy().getYear(),"ACTA",n("10"),n("0"),10,false,List.of(new PartidaDto(r.getId(),n("1200")))));s.generar(c.getId(),YearMonth.from(hoy()).toString());}
 @Test void distribuyeCentavosSinPerdidas(){assertEquals(List.of(n("0.34"),n("0.33"),n("0.33")),FinanzasCalculos.distribuir(n("1.00"),List.of(n("33.3334"),n("33.3333"),n("33.3333"))));assertThrows(IllegalArgumentException.class,()->FinanzasCalculos.distribuir(n("100"),List.of(n("90"))));}
 @Test void mensualConservaTotalAnual(){var total=n("1200.05");BigDecimal suma=BigDecimal.ZERO;for(int i=1;i<=12;i++)suma=suma.add(FinanzasCalculos.mensual(total,i));assertEquals(total,suma);}
 @Test void bloqueaUnidadAjena(){generate();assertThrows(org.springframework.web.server.ResponseStatusException.class,()->s.cuenta(v.getId(),owner,false));assertThrows(org.springframework.web.server.ResponseStatusException.class,()->s.pago(v.getId(),owner,false,new PagoDto(n("1"),"TRANSFERENCIA","X",null,null)));}
 @Test void parcialYAnticipo(){generate();var p=s.pago(u.getId(),admin,true,new PagoDto(n("20"),"EFECTIVO",null,null,null));assertNotNull(p.recibo);assertEquals(n("30.00"),s.cuenta(u.getId(),owner,false).saldo());assertFalse(s.solvencia(u.getId()).alDia());s.pago(u.getId(),admin,true,new PagoDto(n("50"),"EFECTIVO",null,null,null));var a=s.cuenta(u.getId(),owner,false);assertEquals(n("0.00"),a.saldo());assertEquals(n("20.00"),a.credito());assertTrue(s.solvencia(u.getId()).alDia());assertTrue(new String(s.certificado(u.getId(),owner,false)).startsWith("%PDF-1.4"));}
 @Test void pagoPendienteNoReduceDeudaHastaRevision(){generate();var pdf=Base64.getEncoder().encodeToString(FinanzasPdf.crear("Prueba",List.of("Ficticio")));var p=s.pago(u.getId(),owner,false,new PagoDto(n("50"),"TRANSFERENCIA","REF1","application/pdf",pdf));assertEquals("PENDIENTE",p.situacion);assertEquals(n("50.00"),s.cuenta(u.getId(),owner,false).saldo());assertThrows(org.springframework.web.server.ResponseStatusException.class,()->s.comprobante(p.getId(),other,false));s.revisar(p.getId(),admin,new RevisionDto(true,null));assertEquals(n("0.00"),s.cuenta(u.getId(),owner,false).saldo());assertThrows(ReglaNegocioException.class,()->s.revisar(p.getId(),admin,new RevisionDto(true,null)));}
 @Test void repeticionPeriodoNoDuplicaCargos(){generate();s.generar(c.getId(),YearMonth.from(hoy()).toString());assertEquals(2,data.get(FinCargo.class).size());}
 @Test void sinPeriodoActualNoCertifica(){assertFalse(s.solvencia(u.getId()).alDia());assertThrows(ReglaNegocioException.class,()->s.certificado(u.getId(),owner,false));}
 @Test void acuerdoControlaCuotasYSaldos(){generate();var a=s.acuerdo(u.getId(),new AcuerdoDto("DEMO",hoy().plusDays(2),3));assertEquals(3,a.cronograma().size());assertEquals(n("50.00"),a.saldoInicial());s.pago(u.getId(),admin,true,new PagoDto(n("20"),"EFECTIVO",null,null,null));var plan=s.cuenta(u.getId(),owner,false).acuerdos().getFirst();assertEquals("PAGADA",plan.cronograma().getFirst().estado());assertEquals(n("3.34"),plan.cronograma().get(1).cubierto());}
 @Test void moraUnicaSeCalculaSobrePendiente(){assertEquals(n("1.50"),FinanzasCalculos.mora(n("30"),n("5")));}
 @Test void rechazaComprobanteInvalido(){assertThrows(ReglaNegocioException.class,()->s.pago(u.getId(),owner,false,new PagoDto(n("50"),"TRANSFERENCIA","REF","application/pdf","YWJjZGVmZ2hp")));}
}
