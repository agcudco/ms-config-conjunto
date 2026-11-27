package ec.edu.espe.conjunto.dto;

import ec.edu.espe.conjunto.enums.EstadoRegistro;
import java.time.LocalDateTime;
import java.util.UUID;

public record ManzanaRespuesta(
        UUID id,
        UUID conjuntoId,
        UUID etapaId,
        String codigo,
        String nombre,
        String descripcion,
        EstadoRegistro estado,
        LocalDateTime createdAt,
        LocalDateTime updatedAt,
        Long version
) {}
