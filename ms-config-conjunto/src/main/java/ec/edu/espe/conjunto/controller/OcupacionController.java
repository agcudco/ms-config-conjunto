package ec.edu.espe.conjunto.controller;

import ec.edu.espe.conjunto.dto.OcupacionRespuesta;
import ec.edu.espe.conjunto.dto.OcupacionSolicitud;
import ec.edu.espe.conjunto.service.OcupacionService;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@Tag(name = "Ocupaciones")
@RestController
@RequestMapping("/api/v1/ocupaciones")
public class OcupacionController extends ConsultaController<OcupacionSolicitud, OcupacionRespuesta> {
    public OcupacionController(OcupacionService service) {
        super(service);
    }
}
