package ec.edu.espe.conjunto.dto;

import ec.edu.espe.conjunto.enums.CategoriaProyecto;
import ec.edu.espe.conjunto.enums.EstadoRegistro;
import ec.edu.espe.conjunto.enums.TipoProyecto;
import java.time.LocalDateTime;
import java.util.UUID;

public record ConjuntoHabitacionalRespuesta(
        UUID id,
        String codigo,
        String nombre,
        String descripcion,
        String direccion,
        CategoriaProyecto categoriaProyecto,
        TipoProyecto tipoProyecto,
        String regimenPropiedad,
        EstadoRegistro estado,
        LocalDateTime createdAt,
        LocalDateTime updatedAt,
        Long version
) {}
