package ec.edu.espe.conjunto.controller;

import ec.edu.espe.conjunto.dto.AnexoRespuesta;
import ec.edu.espe.conjunto.dto.AnexoSolicitud;
import ec.edu.espe.conjunto.service.AnexoService;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@Tag(name = "Anexos")
@RestController
@RequestMapping("/api/v1/anexos")
public class AnexoController extends CrudController<AnexoSolicitud, AnexoRespuesta> {
    public AnexoController(AnexoService service) {
        super(service);
    }
}
