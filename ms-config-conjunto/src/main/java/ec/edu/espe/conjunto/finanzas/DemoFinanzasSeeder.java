package ec.edu.espe.conjunto.finanzas;
import ec.edu.espe.conjunto.entity.ConjuntoHabitacional;
import jakarta.persistence.EntityManager;
import java.math.BigDecimal;
import java.time.YearMonth;
import java.util.*;
import org.springframework.boot.ApplicationRunner;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;
import static ec.edu.espe.conjunto.finanzas.FinanzasService.*;

@Component @Order(20)
@ConditionalOnProperty(name="app.seed.demo.enabled",havingValue="true")
public class DemoFinanzasSeeder implements ApplicationRunner {
 private final EntityManager em;private final FinanzasService s;
 public DemoFinanzasSeeder(EntityManager em,FinanzasService s){this.em=em;this.s=s;}
 private static BigDecimal n(String x){return new BigDecimal(x);}
 @Override @Transactional
 public void run(ApplicationArguments args){
   var cs=em.createQuery("select c from ConjuntoHabitacional c where c.codigo='DEMO-ARUPOS'",ConjuntoHabitacional.class).getResultList();
   if(cs.isEmpty())return;var c=cs.getFirst().getId();var r=s.resumen(c);
   if(!r.rubros().isEmpty()||!r.presupuestos().isEmpty()||!r.periodos().isEmpty())return;
   var limpieza=s.rubro(c,new RubroDto("DEMO-E01","Limpieza y jardineria","EGRESO","Ficticio"));
   var vigilancia=s.rubro(c,new RubroDto("DEMO-E02","Vigilancia","EGRESO","Ficticio"));
   s.rubro(c,new RubroDto("DEMO-I01","Expensas ordinarias","INGRESO","Ficticio"));
   s.rubro(c,new RubroDto("DEMO-R01","Fondo de reserva","RESERVA","Ficticio"));
   var mes=YearMonth.from(hoy());var anterior=mes.minusMonths(1);
   for(int a: new TreeSet<>(List.of(mes.getYear(),anterior.getYear())))s.registrarPresupuesto(c,new PresupuestoDto(a,"ACTA-DEMO-"+a,n("10"),n("5"),10,true,List.of(new PartidaDto(limpieza.getId(),n("3600")),new PartidaDto(vigilancia.getId(),n("8400")))));
   s.generar(c,anterior.toString());s.cerrar(c,anterior.toString());s.generar(c,mes.toString());
   var u=s.resumen(c).unidades();UUID gestor=UUID.fromString("de000000-0000-4000-8000-000000000005");
   var u1=u.stream().filter(x->x.codigo().equals("A-01")).findFirst().orElseThrow().id();var u2=u.stream().filter(x->x.codigo().equals("A-02")).findFirst().orElseThrow().id();var u3=u.stream().filter(x->x.codigo().equals("A-03")).findFirst().orElseThrow().id();
   s.pago(u1,gestor,true,new PagoDto(n("350"),"TRANSFERENCIA","DEMO-TR-001",null,null));
   s.pago(u2,gestor,true,new PagoDto(n("60"),"EFECTIVO",null,null,null));
   s.extraordinaria(c,new ExtraDto(mes.toString(),"Mejora de iluminacion DEMO","ACTA-DEMO-EXTRA",hoy().plusDays(10),n("100"),null));
   s.acuerdo(u2,new AcuerdoDto("ACUERDO-DEMO",hoy().plusDays(10),3));
   var pdf=Base64.getEncoder().encodeToString(FinanzasPdf.crear("COMPROBANTE FICTICIO",List.of("Transferencia de prueba - no acredita dinero real","USD 75","DEMO-PENDIENTE-001")));
   s.pago(u3,UUID.fromString("de000000-0000-4000-8000-000000000003"),false,new PagoDto(n("75"),"TRANSFERENCIA","DEMO-PENDIENTE-001","application/pdf",pdf));
 }
}
