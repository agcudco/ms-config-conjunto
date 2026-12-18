package ec.edu.espe.conjunto.controller;

import ec.edu.espe.conjunto.dto.AsignacionAnexoRespuesta;
import ec.edu.espe.conjunto.dto.AsignacionAnexoSolicitud;
import ec.edu.espe.conjunto.service.AsignacionAnexoService;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@Tag(name = "Asignaciones de anexos")
@RestController
@RequestMapping("/api/v1/asignaciones-anexos")
public class AsignacionAnexoController extends ConsultaController<AsignacionAnexoSolicitud, AsignacionAnexoRespuesta> {
    public AsignacionAnexoController(AsignacionAnexoService service) {
        super(service);
    }
}
