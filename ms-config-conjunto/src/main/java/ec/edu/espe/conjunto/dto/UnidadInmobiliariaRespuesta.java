package ec.edu.espe.conjunto.dto;

import ec.edu.espe.conjunto.enums.EstadoOcupacion;
import ec.edu.espe.conjunto.enums.EstadoRegistro;
import ec.edu.espe.conjunto.enums.TipoUnidad;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.UUID;

public record UnidadInmobiliariaRespuesta(
        UUID id,
        UUID conjuntoId,
        UUID etapaId,
        UUID manzanaId,
        UUID bloqueId,
        UUID pisoId,
        String codigo,
        TipoUnidad tipoUnidad,
        BigDecimal areaM2,
        BigDecimal alicuotaPct,
        EstadoOcupacion estadoOcupacion,
        String descripcion,
        EstadoRegistro estado,
        LocalDateTime createdAt,
        LocalDateTime updatedAt,
        Long version
) {}
