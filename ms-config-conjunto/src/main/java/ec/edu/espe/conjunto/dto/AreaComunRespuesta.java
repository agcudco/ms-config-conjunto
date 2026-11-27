package ec.edu.espe.conjunto.dto;

import ec.edu.espe.conjunto.enums.EstadoRegistro;
import ec.edu.espe.conjunto.enums.TipoAreaComun;
import java.time.LocalDateTime;
import java.util.UUID;

public record AreaComunRespuesta(
        UUID id,
        UUID conjuntoId,
        String codigo,
        String nombre,
        TipoAreaComun tipoArea,
        String descripcion,
        Integer capacidadPersonas,
        EstadoRegistro estado,
        LocalDateTime createdAt,
        LocalDateTime updatedAt,
        Long version
) {}
