package ec.edu.espe.conjunto.controller;

import ec.edu.espe.conjunto.dto.ResidenciaSolicitudes.*;
import ec.edu.espe.conjunto.service.ResidenciaService;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import java.util.Map;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@RestController @RequestMapping("/api/v1/residentes/unidades") @Tag(name="Copropietarios y viviendas")
public class ResidenciaController {
    private final ResidenciaService service;
    public ResidenciaController(ResidenciaService service) { this.service=service; }
    @GetMapping("/{unidadId}") public Map<String,Object> historial(@PathVariable UUID unidadId) { return service.historial(unidadId); }
    @PostMapping("/{unidadId}/titulares") @ResponseStatus(HttpStatus.CREATED) public void titular(@PathVariable UUID unidadId,@Valid @RequestBody AltaTitular dto) { service.altaTitular(unidadId,dto); }
    @PutMapping("/{unidadId}/titulares/{id}/mandatario") @ResponseStatus(HttpStatus.NO_CONTENT) public void mandatario(@PathVariable UUID unidadId,@PathVariable UUID id) { service.mandatario(unidadId,id); }
    @PostMapping("/{unidadId}/transferencias") @ResponseStatus(HttpStatus.NO_CONTENT) public void transferencia(@PathVariable UUID unidadId,@Valid @RequestBody Transferencia dto) { service.transferir(unidadId,dto); }
    @PostMapping("/{unidadId}/ocupaciones") @ResponseStatus(HttpStatus.CREATED) public void ocupacion(@PathVariable UUID unidadId,@Valid @RequestBody AltaOcupacion dto) { service.altaOcupacion(unidadId,dto); }
    @PostMapping("/{unidadId}/ocupaciones/{id}/cierre") @ResponseStatus(HttpStatus.NO_CONTENT) public void cerrarOcupacion(@PathVariable UUID unidadId,@PathVariable UUID id,@Valid @RequestBody Cierre dto) { service.finOcupacion(unidadId,id,dto); }
    @PostMapping("/{unidadId}/vehiculos") @ResponseStatus(HttpStatus.CREATED) public void vehiculo(@PathVariable UUID unidadId,@Valid @RequestBody AltaVehiculo dto) { service.altaVehiculo(unidadId,dto); }
    @PostMapping("/{unidadId}/vehiculos/{id}/cierre") @ResponseStatus(HttpStatus.NO_CONTENT) public void cerrarVehiculo(@PathVariable UUID unidadId,@PathVariable UUID id,@Valid @RequestBody Cierre dto) { service.finVehiculo(unidadId,id,dto); }
    @PostMapping("/{unidadId}/anexos") @ResponseStatus(HttpStatus.CREATED) public void anexo(@PathVariable UUID unidadId,@Valid @RequestBody AltaAnexo dto) { service.altaAnexo(unidadId,dto); }
    @PostMapping("/{unidadId}/anexos/{id}/cierre") @ResponseStatus(HttpStatus.NO_CONTENT) public void cerrarAnexo(@PathVariable UUID unidadId,@PathVariable UUID id,@Valid @RequestBody Cierre dto) { service.finAnexo(unidadId,id,dto); }
    @PostMapping("/{unidadId}/visitas") @ResponseStatus(HttpStatus.CREATED) public void visita(@PathVariable UUID unidadId,@Valid @RequestBody AltaVisita dto) { service.altaVisita(unidadId,dto); }
    @PostMapping("/{unidadId}/visitas/{id}/cierre") @ResponseStatus(HttpStatus.NO_CONTENT) public void cerrarVisita(@PathVariable UUID unidadId,@PathVariable UUID id,@Valid @RequestBody Cierre dto) { service.finVisita(unidadId,id,dto); }
}
