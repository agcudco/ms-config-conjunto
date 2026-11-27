package ec.edu.espe.conjunto.dto;

import ec.edu.espe.conjunto.enums.EstadoRegistro;
import ec.edu.espe.conjunto.enums.TipoBloque;
import java.time.LocalDateTime;
import java.util.UUID;

public record BloqueRespuesta(
        UUID id,
        UUID conjuntoId,
        UUID etapaId,
        UUID manzanaId,
        String codigo,
        String nombre,
        TipoBloque tipoBloque,
        String descripcion,
        EstadoRegistro estado,
        LocalDateTime createdAt,
        LocalDateTime updatedAt,
        Long version
) {}
