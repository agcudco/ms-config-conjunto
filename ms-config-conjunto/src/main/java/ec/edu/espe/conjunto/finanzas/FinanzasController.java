package ec.edu.espe.conjunto.finanzas;
import jakarta.servlet.http.HttpServletRequest;
import java.util.*;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;
import static ec.edu.espe.conjunto.finanzas.FinanzasService.*;

@RestController
@RequestMapping("/api/v1/finanzas")
public class FinanzasController {
 private final FinanzasService s;
 public FinanzasController(FinanzasService s){this.s=s;}
 private UUID usuario(HttpServletRequest r){return UUID.fromString((String)r.getAttribute("usuarioAutenticado"));}
 private boolean admin(HttpServletRequest r){return Boolean.TRUE.equals(r.getAttribute("gestorAutenticado"));}
 @GetMapping("/conjuntos/{c}") public Resumen resumen(@PathVariable UUID c){return s.resumen(c);}
 @PostMapping("/conjuntos/{c}/rubros") public FinRubro rubro(@PathVariable UUID c,@RequestBody RubroDto d){return s.rubro(c,d);}
 @PostMapping("/conjuntos/{c}/presupuestos") public FinPresupuesto presupuesto(@PathVariable UUID c,@RequestBody PresupuestoDto d){return s.registrarPresupuesto(c,d);}
 @PutMapping("/conjuntos/{c}/alicuotas") public void alicuotas(@PathVariable UUID c,@RequestBody List<AlicuotaDto> d){s.alicuotas(c,d);}
 @GetMapping("/conjuntos/{c}/simulacion/{mes}") public List<Distribucion> simular(@PathVariable UUID c,@PathVariable String mes){return s.simular(c,mes);}
 @PostMapping("/conjuntos/{c}/periodos/{mes}") public FinPeriodo generar(@PathVariable UUID c,@PathVariable String mes){return s.generar(c,mes);}
 @PostMapping("/conjuntos/{c}/periodos/{mes}/cierre") public FinPeriodo cerrar(@PathVariable UUID c,@PathVariable String mes){return s.cerrar(c,mes);}
 @PostMapping("/conjuntos/{c}/extraordinarias") public void extra(@PathVariable UUID c,@RequestBody ExtraDto d){s.extraordinaria(c,d);}
 @PostMapping("/conjuntos/{c}/fondos/retiros") public void retiro(@PathVariable UUID c,@RequestBody FondoDto d){s.retiroFondo(c,d);}
 @GetMapping("/conjuntos/{c}/morosidad") public List<Moroso> morosos(@PathVariable UUID c){return s.morosidad(c);}
 @GetMapping("/unidades/{u}/cuenta") public Cuenta cuenta(@PathVariable UUID u,HttpServletRequest r){return s.cuenta(u,usuario(r),admin(r));}
 @PostMapping("/unidades/{u}/pagos") public PagoVista pago(@PathVariable UUID u,@RequestBody PagoDto d,HttpServletRequest r){var p=s.pago(u,usuario(r),admin(r),d);return new PagoVista(p.getId(),p.unidadId,p.monto,p.disponible,p.metodo,p.referencia,p.situacion,p.recibo,p.fecha,p.fechaAprobacion,p.mime!=null,p.motivo);}
 @PostMapping("/pagos/{id}/revision") public void revisar(@PathVariable UUID id,@RequestBody RevisionDto d,HttpServletRequest r){s.revisar(id,usuario(r),d);}
 @PostMapping("/unidades/{u}/acuerdos") public AcuerdoVista acuerdo(@PathVariable UUID u,@RequestBody AcuerdoDto d){return s.acuerdo(u,d);}
 @GetMapping("/unidades/{u}/solvencia") public Solvencia solvencia(@PathVariable UUID u){return s.solvencia(u);}
 @GetMapping("/unidades/{u}/certificado") public ResponseEntity<byte[]> certificado(@PathVariable UUID u,HttpServletRequest r){return descarga(s.certificado(u,usuario(r),admin(r)),"application/pdf","certificado.pdf");}
 @GetMapping("/pagos/{id}/recibo") public ResponseEntity<byte[]> recibo(@PathVariable UUID id,HttpServletRequest r){return descarga(s.recibo(id,usuario(r),admin(r)),"application/pdf","recibo.pdf");}
 @GetMapping("/pagos/{id}/comprobante") public ResponseEntity<byte[]> comprobante(@PathVariable UUID id,HttpServletRequest r){var p=s.comprobante(id,usuario(r),admin(r));return descarga(p.comprobante,p.mime,"comprobante"+(p.mime.equals("application/pdf")?".pdf":p.mime.equals("image/png")?".png":".jpg"));}
 private ResponseEntity<byte[]> descarga(byte[] data,String tipo,String filename){return ResponseEntity.ok().contentType(MediaType.parseMediaType(tipo)).header(HttpHeaders.CONTENT_DISPOSITION,"attachment; filename=\""+filename+"\"").header("X-Content-Type-Options","nosniff").cacheControl(CacheControl.noStore()).body(data);}
}
