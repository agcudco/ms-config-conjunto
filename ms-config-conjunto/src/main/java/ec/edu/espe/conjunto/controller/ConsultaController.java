package ec.edu.espe.conjunto.controller;

import ec.edu.espe.conjunto.dto.PaginaDto;
import ec.edu.espe.conjunto.service.CrudService;
import java.util.UUID;
import org.springframework.web.bind.annotation.*;

/** Consultas compatibles; las mutaciones se realizan en ResidenciaController para preservar las reglas. */
public abstract class ConsultaController<S,R> {
    private final CrudService<S,R> service;
    protected ConsultaController(CrudService<S,R> service) { this.service=service; }
    @GetMapping public PaginaDto<R> listar(@RequestParam(defaultValue="1") int pagina,@RequestParam(defaultValue="20") int tamano) { return service.listar(pagina,tamano); }
    @GetMapping("/{id}") public R obtener(@PathVariable UUID id) { return service.obtener(id); }
}
