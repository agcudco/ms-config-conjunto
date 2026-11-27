package ec.edu.espe.conjunto.dto;

import ec.edu.espe.conjunto.enums.CategoriaProyecto;
import ec.edu.espe.conjunto.enums.EstadoRegistro;
import ec.edu.espe.conjunto.enums.TipoProyecto;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record ConjuntoHabitacionalSolicitud(
        @NotBlank @Size(max = 40) String codigo,
        @NotBlank @Size(max = 180) String nombre,
        @Size(max = 1000) String descripcion,
        @Size(max = 255) String direccion,
        @NotNull CategoriaProyecto categoriaProyecto,
        @NotNull TipoProyecto tipoProyecto,
        @Size(max = 120) String regimenPropiedad,
        EstadoRegistro estado
) {}
