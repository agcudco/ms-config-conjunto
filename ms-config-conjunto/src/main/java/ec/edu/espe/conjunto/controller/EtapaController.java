package ec.edu.espe.conjunto.controller;

import ec.edu.espe.conjunto.dto.EtapaRespuesta;
import ec.edu.espe.conjunto.dto.EtapaSolicitud;
import ec.edu.espe.conjunto.service.EtapaService;
import io.swagger.v3.oas.annotations.tags.Tag;
import java.util.Map;
import java.util.UUID;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@Tag(name = "Etapas")
@RestController
@RequestMapping("/api/v1/etapas")
public class EtapaController extends CrudController<EtapaSolicitud, EtapaRespuesta> {
    private final EtapaService service;

    public EtapaController(EtapaService service) {
        super(service);
        this.service = service;
    }

    @GetMapping("/siguiente-codigo")
    public Map<String, String> siguienteCodigo(@RequestParam UUID conjuntoId) {
        return Map.of("codigo", service.siguienteCodigo(conjuntoId));
    }
}
