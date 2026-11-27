package ec.edu.espe.conjunto.dto;

import ec.edu.espe.conjunto.enums.EstadoRegistro;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.UUID;

public record TitularidadRespuesta(
        UUID id,
        UUID unidadId,
        UUID personaId,
        BigDecimal porcentaje,
        LocalDate fechaInicio,
        LocalDate fechaFin,
        EstadoRegistro estado,
        LocalDateTime createdAt,
        LocalDateTime updatedAt,
        Long version
) {}
