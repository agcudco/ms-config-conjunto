package ec.edu.espe.conjunto.dto;

import ec.edu.espe.conjunto.enums.EstadoRegistro;
import java.util.UUID;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record ManzanaSolicitud(
        @NotNull UUID conjuntoId,
        UUID etapaId,
        @NotBlank @Size(max = 40) String codigo,
        @Size(max = 150) String nombre,
        @Size(max = 700) String descripcion,
        EstadoRegistro estado
) {}
