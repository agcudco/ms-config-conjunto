package ec.edu.espe.conjunto.controller;

import ec.edu.espe.conjunto.dto.ConjuntoHabitacionalRespuesta;
import ec.edu.espe.conjunto.dto.ConjuntoHabitacionalSolicitud;
import ec.edu.espe.conjunto.service.ConjuntoHabitacionalService;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@Tag(name = "Conjuntos habitacionales")
@RestController
@RequestMapping("/api/v1/conjuntos")
public class ConjuntoHabitacionalController extends CrudController<ConjuntoHabitacionalSolicitud, ConjuntoHabitacionalRespuesta> {
    public ConjuntoHabitacionalController(ConjuntoHabitacionalService service) {
        super(service);
    }
}
