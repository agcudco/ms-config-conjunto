package ec.edu.espe.conjunto.dto;

import ec.edu.espe.conjunto.enums.EstadoRegistro;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.UUID;

public record AsignacionAnexoRespuesta(
        UUID id,
        UUID anexoId,
        UUID unidadId,
        LocalDate fechaInicio,
        LocalDate fechaFin,
        EstadoRegistro estado,
        LocalDateTime createdAt,
        LocalDateTime updatedAt,
        Long version
) {}
