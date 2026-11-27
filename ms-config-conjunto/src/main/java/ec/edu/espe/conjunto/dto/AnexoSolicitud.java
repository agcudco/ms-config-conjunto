package ec.edu.espe.conjunto.dto;

import ec.edu.espe.conjunto.enums.EstadoRegistro;
import ec.edu.espe.conjunto.enums.TipoAnexo;
import java.util.UUID;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record AnexoSolicitud(
        @NotNull UUID conjuntoId,
        @NotBlank @Size(max = 40) String codigo,
        @NotNull TipoAnexo tipoAnexo,
        @Size(max = 700) String descripcion,
        EstadoRegistro estado
) {}
