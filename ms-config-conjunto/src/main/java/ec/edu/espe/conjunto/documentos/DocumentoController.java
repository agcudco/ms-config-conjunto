package ec.edu.espe.conjunto.documentos;
import jakarta.servlet.http.HttpServletRequest;
import java.util.*;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.util.UriUtils;
import java.nio.charset.StandardCharsets;
@RestController @RequestMapping("/api/v1/documentos")
public class DocumentoController {
 private final DocumentoService s;
 public DocumentoController(DocumentoService s){this.s=s;}
 private UUID user(HttpServletRequest r){return UUID.fromString((String)r.getAttribute("usuarioAutenticado"));}
 private boolean admin(HttpServletRequest r){return Boolean.TRUE.equals(r.getAttribute("gestorAutenticado"));}
 @GetMapping("/unidades/{u}") public List<DocumentoService.Vista> listar(@PathVariable UUID u,HttpServletRequest r){return s.listar(u,user(r),admin(r));}
 @PostMapping("/unidades/{u}") public DocumentoService.Vista cargar(@PathVariable UUID u,@RequestBody DocumentoService.Carga c,HttpServletRequest r){return s.cargar(u,user(r),admin(r),c);}
 public record Edicion(String nombre,String descripcion){}
 @PatchMapping("/{id}") public void editar(@PathVariable UUID id,@RequestBody Edicion e,HttpServletRequest r){s.editar(id,user(r),admin(r),e.nombre(),e.descripcion());}
 @DeleteMapping("/{id}") public void borrar(@PathVariable UUID id,HttpServletRequest r){s.eliminar(id,user(r),admin(r));}
 @GetMapping("/{id}/archivo") public ResponseEntity<byte[]> archivo(@PathVariable UUID id,HttpServletRequest r){
  var d=s.archivo(id,user(r),admin(r));return ResponseEntity.ok().contentType(MediaType.parseMediaType(d.mime)).header(HttpHeaders.CONTENT_DISPOSITION,ContentDisposition.inline().filename(d.nombre,StandardCharsets.UTF_8).build().toString()).header("X-Content-Type-Options","nosniff").header("Content-Security-Policy","default-src 'none'; sandbox").cacheControl(CacheControl.noStore()).body(d.contenido);
 }
}
