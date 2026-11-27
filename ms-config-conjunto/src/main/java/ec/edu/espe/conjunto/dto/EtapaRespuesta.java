package ec.edu.espe.conjunto.dto;

import ec.edu.espe.conjunto.enums.EstadoRegistro;
import java.time.LocalDateTime;
import java.util.UUID;

public record EtapaRespuesta(
        UUID id,
        UUID conjuntoId,
        String codigo,
        String nombre,
        String descripcion,
        EstadoRegistro estado,
        LocalDateTime createdAt,
        LocalDateTime updatedAt,
        Long version
) {}
