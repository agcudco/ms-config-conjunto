package ec.edu.espe.conjunto.controller;

import ec.edu.espe.conjunto.service.MiResidenciaService;
import java.util.List;
import java.util.UUID;
import org.springframework.web.bind.annotation.*;
import org.springframework.http.CacheControl;
import org.springframework.http.ResponseEntity;

@RestController @RequestMapping("/api/v1/mi-residencia")
public class MiResidenciaController {
    private final MiResidenciaService service;
    public MiResidenciaController(MiResidenciaService service) { this.service=service; }
    @GetMapping public ResponseEntity<List<MiResidenciaService.UnidadVista>> consultar(@RequestAttribute("usuarioAutenticado") String usuarioAutenticado) {
        // Identity is set by the JWT interceptor, never by query or body.
        return ResponseEntity.ok().cacheControl(CacheControl.noStore()).body(service.consultar(UUID.fromString(usuarioAutenticado)));
    }
}
