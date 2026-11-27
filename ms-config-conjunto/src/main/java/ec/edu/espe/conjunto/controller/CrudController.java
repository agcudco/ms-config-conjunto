package ec.edu.espe.conjunto.controller;

import ec.edu.espe.conjunto.dto.PaginaDto;
import ec.edu.espe.conjunto.service.CrudService;
import io.swagger.v3.oas.annotations.Operation;
import jakarta.validation.Valid;
import java.util.UUID;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestParam;

public abstract class CrudController<S, R> {
    private final CrudService<S, R> service;

    protected CrudController(CrudService<S, R> service) {
        this.service = service;
    }

    @Operation(summary = "Listar registros con paginación")
    @GetMapping
    public PaginaDto<R> listar(@RequestParam(defaultValue = "1") int pagina,
            @RequestParam(defaultValue = "20") int tamano) {
        return service.listar(pagina, tamano);
    }

    @Operation(summary = "Consultar un registro por ID")
    @GetMapping("/{id}")
    public R obtener(@PathVariable UUID id) {
        return service.obtener(id);
    }

    @Operation(summary = "Crear un registro")
    @PostMapping
    public ResponseEntity<R> crear(@Valid @RequestBody S solicitud) {
        return ResponseEntity.status(201).body(service.crear(solicitud));
    }

    @Operation(summary = "Actualizar un registro")
    @PutMapping("/{id}")
    public R actualizar(@PathVariable UUID id, @Valid @RequestBody S solicitud) {
        return service.actualizar(id, solicitud);
    }

    @Operation(summary = "Dar de baja un registro")
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> eliminar(@PathVariable UUID id) {
        service.eliminar(id);
        return ResponseEntity.noContent().build();
    }
}
