package ec.edu.espe.conjunto.controller;

import ec.edu.espe.conjunto.dto.ManzanaRespuesta;
import ec.edu.espe.conjunto.dto.ManzanaSolicitud;
import ec.edu.espe.conjunto.service.ManzanaService;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@Tag(name = "Manzanas")
@RestController
@RequestMapping("/api/v1/manzanas")
public class ManzanaController extends CrudController<ManzanaSolicitud, ManzanaRespuesta> {
    public ManzanaController(ManzanaService service) {
        super(service);
    }
}
