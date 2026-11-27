package ec.edu.espe.conjunto.dto;

import ec.edu.espe.conjunto.enums.EstadoRegistro;
import java.time.LocalDate;
import java.util.UUID;
import jakarta.validation.constraints.NotNull;

public record AsignacionAnexoSolicitud(
        @NotNull UUID anexoId,
        @NotNull UUID unidadId,
        @NotNull LocalDate fechaInicio,
        LocalDate fechaFin,
        EstadoRegistro estado
) {}
