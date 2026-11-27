package ec.edu.espe.conjunto.controller;

import ec.edu.espe.conjunto.dto.UnidadInmobiliariaRespuesta;
import ec.edu.espe.conjunto.dto.UnidadInmobiliariaSolicitud;
import ec.edu.espe.conjunto.service.UnidadInmobiliariaService;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@Tag(name = "Unidades inmobiliarias")
@RestController
@RequestMapping("/api/v1/unidades")
public class UnidadInmobiliariaController extends CrudController<UnidadInmobiliariaSolicitud, UnidadInmobiliariaRespuesta> {
    public UnidadInmobiliariaController(UnidadInmobiliariaService service) {
        super(service);
    }
}
