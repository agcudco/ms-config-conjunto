package ec.edu.espe.conjunto.controller;

import ec.edu.espe.conjunto.dto.TitularidadRespuesta;
import ec.edu.espe.conjunto.dto.TitularidadSolicitud;
import ec.edu.espe.conjunto.service.TitularidadService;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@Tag(name = "Titularidades")
@RestController
@RequestMapping("/api/v1/titularidades")
public class TitularidadController extends ConsultaController<TitularidadSolicitud, TitularidadRespuesta> {
    public TitularidadController(TitularidadService service) {
        super(service);
    }
}
