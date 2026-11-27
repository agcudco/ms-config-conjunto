package ec.edu.espe.conjunto.controller;

import ec.edu.espe.conjunto.dto.BloqueRespuesta;
import ec.edu.espe.conjunto.dto.BloqueSolicitud;
import ec.edu.espe.conjunto.service.BloqueService;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@Tag(name = "Bloques")
@RestController
@RequestMapping("/api/v1/bloques")
public class BloqueController extends CrudController<BloqueSolicitud, BloqueRespuesta> {
    public BloqueController(BloqueService service) {
        super(service);
    }
}
