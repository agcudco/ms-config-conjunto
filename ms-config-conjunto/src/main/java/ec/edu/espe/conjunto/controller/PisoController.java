package ec.edu.espe.conjunto.controller;

import ec.edu.espe.conjunto.dto.PisoRespuesta;
import ec.edu.espe.conjunto.dto.PisoSolicitud;
import ec.edu.espe.conjunto.service.PisoService;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@Tag(name = "Pisos")
@RestController
@RequestMapping("/api/v1/pisos")
public class PisoController extends CrudController<PisoSolicitud, PisoRespuesta> {
    public PisoController(PisoService service) {
        super(service);
    }
}
