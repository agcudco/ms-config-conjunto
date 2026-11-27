package ec.edu.espe.conjunto.controller;

import ec.edu.espe.conjunto.dto.EtapaRespuesta;
import ec.edu.espe.conjunto.dto.EtapaSolicitud;
import ec.edu.espe.conjunto.service.EtapaService;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@Tag(name = "Etapas")
@RestController
@RequestMapping("/api/v1/etapas")
public class EtapaController extends CrudController<EtapaSolicitud, EtapaRespuesta> {
    public EtapaController(EtapaService service) {
        super(service);
    }
}
