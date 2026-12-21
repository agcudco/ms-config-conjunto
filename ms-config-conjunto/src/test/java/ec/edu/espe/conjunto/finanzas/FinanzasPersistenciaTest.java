package ec.edu.espe.conjunto.finanzas;
import static org.junit.jupiter.api.Assertions.*;
import ec.edu.espe.conjunto.MsConfigConjuntoApplication;
import ec.edu.espe.conjunto.repository.ConjuntoHabitacionalRepository;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.springframework.boot.WebApplicationType;
import org.springframework.boot.builder.SpringApplicationBuilder;

class FinanzasPersistenciaTest {
 @Test void cargaDemostracionYConsultaEstadoDeCuenta(){
   try(var context=new SpringApplicationBuilder(MsConfigConjuntoApplication.class).web(WebApplicationType.NONE).run(
      "--spring.datasource.url=jdbc:h2:mem:finanzas_it;MODE=PostgreSQL;DB_CLOSE_DELAY=-1",
      "--spring.datasource.driver-class-name=org.h2.Driver","--spring.datasource.username=sa","--spring.datasource.password=",
      "--spring.jpa.hibernate.ddl-auto=create-drop","--spring.jpa.show-sql=false","--app.seed.demo.enabled=true")){
     var c=context.getBean(ConjuntoHabitacionalRepository.class).findByCodigoIgnoreCaseAndDeletedAtIsNull("DEMO-ARUPOS").orElseThrow();
     var s=context.getBean(FinanzasService.class);
     var r=s.resumen(c.getId());assertEquals(10,r.unidades().size());assertEquals(2,r.periodos().size());assertEquals(1,r.pendientes().size());assertFalse(r.presupuestos().isEmpty());
     UUID u1=r.unidades().stream().filter(u->u.codigo().equals("A-01")).findFirst().orElseThrow().id();
     UUID u2=r.unidades().stream().filter(u->u.codigo().equals("A-02")).findFirst().orElseThrow().id();
     UUID owner=UUID.fromString("de000000-0000-4000-8000-000000000001");
     var a=s.cuenta(u1,owner,false);assertTrue(a.periodoActualGenerado());assertEquals(0,a.saldo().signum());assertTrue(a.credito().signum()>0);assertTrue(s.solvencia(u1).alDia());
     assertTrue(s.cuenta(u2,owner,false).saldo().signum()>0);assertFalse(s.solvencia(u2).alDia());
     var docs=context.getBean(ec.edu.espe.conjunto.documentos.DocumentoService.class);
     var pdf=java.util.Base64.getEncoder().encodeToString("%PDF-1.4 prueba".getBytes(java.nio.charset.StandardCharsets.US_ASCII));
     var doc=docs.cargar(u1,owner,false,new ec.edu.espe.conjunto.documentos.DocumentoService.Carga("contrato.pdf",null,"CONTRATO","application/pdf",pdf));
     assertEquals(1,docs.listar(u1,owner,false).size());
     assertThrows(org.springframework.web.server.ResponseStatusException.class,()->docs.archivo(doc.id(),UUID.randomUUID(),false));
     docs.editar(doc.id(),owner,false,"nuevo.pdf",null);docs.eliminar(doc.id(),owner,false);assertTrue(docs.listar(u1,owner,false).isEmpty());
     assertThrows(org.springframework.web.server.ResponseStatusException.class,()->docs.cargar(u1,owner,false,new ec.edu.espe.conjunto.documentos.DocumentoService.Carga("falso.pdf",null,"OTRO","application/pdf","YWJjZGVmZ2g=")));
     var p=r.pendientes().getFirst();assertTrue(s.comprobante(p.id(),UUID.fromString("de000000-0000-4000-8000-000000000003"),false).comprobante.length>0);
   }
 }
}
