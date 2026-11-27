package ec.edu.espe.conjunto.dto;

import ec.edu.espe.conjunto.enums.EstadoRegistro;
import ec.edu.espe.conjunto.enums.TipoAreaComun;
import java.util.UUID;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PositiveOrZero;
import jakarta.validation.constraints.Size;

public record AreaComunSolicitud(
        @NotNull UUID conjuntoId,
        @NotBlank @Size(max = 40) String codigo,
        @NotBlank @Size(max = 150) String nombre,
        @NotNull TipoAreaComun tipoArea,
        @Size(max = 700) String descripcion,
        @PositiveOrZero Integer capacidadPersonas,
        EstadoRegistro estado
) {}
