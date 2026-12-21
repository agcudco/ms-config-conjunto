package ec.edu.espe.conjunto;
import org.junit.jupiter.api.Test;
import org.springframework.boot.WebApplicationType;
import org.springframework.boot.builder.SpringApplicationBuilder;
import static org.junit.jupiter.api.Assertions.assertNotNull;

class MsConfigConjuntoApplicationTests {
 @Test void contextLoads(){
   try(var context=new SpringApplicationBuilder(MsConfigConjuntoApplication.class).web(WebApplicationType.NONE).run(
     "--spring.datasource.url=jdbc:h2:mem:conjunto_context;MODE=PostgreSQL;DB_CLOSE_DELAY=-1",
     "--spring.datasource.driver-class-name=org.h2.Driver","--spring.datasource.username=sa","--spring.datasource.password=","--spring.jpa.hibernate.ddl-auto=create-drop","--spring.jpa.show-sql=false")){
     assertNotNull(context.getBean(ec.edu.espe.conjunto.finanzas.FinanzasService.class));
   }
 }
}
