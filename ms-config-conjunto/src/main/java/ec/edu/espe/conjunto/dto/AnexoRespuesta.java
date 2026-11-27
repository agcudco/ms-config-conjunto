package ec.edu.espe.conjunto.dto;

import ec.edu.espe.conjunto.enums.EstadoRegistro;
import ec.edu.espe.conjunto.enums.TipoAnexo;
import java.time.LocalDateTime;
import java.util.UUID;

public record AnexoRespuesta(
        UUID id,
        UUID conjuntoId,
        String codigo,
        TipoAnexo tipoAnexo,
        String descripcion,
        EstadoRegistro estado,
        LocalDateTime createdAt,
        LocalDateTime updatedAt,
        Long version
) {}
