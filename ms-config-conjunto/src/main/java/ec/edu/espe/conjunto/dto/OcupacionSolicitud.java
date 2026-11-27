package ec.edu.espe.conjunto.dto;

import ec.edu.espe.conjunto.enums.EstadoRegistro;
import ec.edu.espe.conjunto.enums.TipoOcupacion;
import java.time.LocalDate;
import java.util.UUID;
import jakarta.validation.constraints.NotNull;

public record OcupacionSolicitud(
        @NotNull UUID unidadId,
        @NotNull UUID personaId,
        @NotNull TipoOcupacion tipoOcupacion,
        @NotNull LocalDate fechaInicio,
        LocalDate fechaFin,
        EstadoRegistro estado
) {}
