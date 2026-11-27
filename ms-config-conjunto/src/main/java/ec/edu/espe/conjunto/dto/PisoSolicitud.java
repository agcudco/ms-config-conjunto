package ec.edu.espe.conjunto.dto;

import ec.edu.espe.conjunto.enums.EstadoRegistro;
import java.util.UUID;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record PisoSolicitud(
        @NotNull UUID bloqueId,
        @NotNull Integer numeroNivel,
        @Size(max = 40) String codigo,
        @Size(max = 700) String descripcion,
        EstadoRegistro estado
) {}
