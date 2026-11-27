package ec.edu.espe.conjunto.dto;

import ec.edu.espe.conjunto.enums.EstadoRegistro;
import java.time.LocalDateTime;
import java.util.UUID;

public record PisoRespuesta(
        UUID id,
        UUID bloqueId,
        Integer numeroNivel,
        String codigo,
        String descripcion,
        EstadoRegistro estado,
        LocalDateTime createdAt,
        LocalDateTime updatedAt,
        Long version
) {}
