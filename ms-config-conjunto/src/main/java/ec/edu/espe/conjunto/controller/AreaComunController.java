package ec.edu.espe.conjunto.controller;

import ec.edu.espe.conjunto.dto.AreaComunRespuesta;
import ec.edu.espe.conjunto.dto.AreaComunSolicitud;
import ec.edu.espe.conjunto.service.AreaComunService;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@Tag(name = "Áreas comunes")
@RestController
@RequestMapping("/api/v1/areas-comunes")
public class AreaComunController extends CrudController<AreaComunSolicitud, AreaComunRespuesta> {
    public AreaComunController(AreaComunService service) {
        super(service);
    }
}
