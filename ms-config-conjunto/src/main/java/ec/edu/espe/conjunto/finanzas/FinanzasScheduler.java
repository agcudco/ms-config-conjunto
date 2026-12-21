package ec.edu.espe.conjunto.finanzas;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import org.slf4j.LoggerFactory;
import java.time.YearMonth;
@Component
public class FinanzasScheduler {
 private final FinanzasService s;
 public FinanzasScheduler(FinanzasService s){this.s=s;}
 @Scheduled(cron="0 15 1 * * *",zone="America/Guayaquil")
 public void ejecutar(){for(var c:s.automaticos()){try{s.actualizarMoras(c);s.generar(c,YearMonth.from(FinanzasService.hoy()).toString());}catch(RuntimeException e){LoggerFactory.getLogger(getClass()).warn("Generacion automatica pendiente para conjunto {}: {}",c,e.getMessage());}}}
}
