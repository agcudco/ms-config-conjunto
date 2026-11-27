package ec.edu.espe.conjunto.dto;

import ec.edu.espe.conjunto.enums.EstadoRegistro;
import ec.edu.espe.conjunto.enums.TipoOcupacion;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.UUID;

public record OcupacionRespuesta(
        UUID id,
        UUID unidadId,
        UUID personaId,
        TipoOcupacion tipoOcupacion,
        LocalDate fechaInicio,
        LocalDate fechaFin,
        EstadoRegistro estado,
        LocalDateTime createdAt,
        LocalDateTime updatedAt,
        Long version
) {}
