package ec.edu.espe.conjunto.dto;

import ec.edu.espe.conjunto.enums.EstadoOcupacion;
import ec.edu.espe.conjunto.enums.EstadoRegistro;
import ec.edu.espe.conjunto.enums.TipoUnidad;
import java.math.BigDecimal;
import java.util.UUID;
import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PositiveOrZero;
import jakarta.validation.constraints.Size;

public record UnidadInmobiliariaSolicitud(
        @NotNull UUID conjuntoId,
        UUID etapaId,
        UUID manzanaId,
        UUID bloqueId,
        UUID pisoId,
        @NotBlank @Size(max = 40) String codigo,
        @NotNull TipoUnidad tipoUnidad,
        @PositiveOrZero @Digits(integer = 10, fraction = 2) BigDecimal areaM2,
        @PositiveOrZero @DecimalMax("100") @Digits(integer = 4, fraction = 4) BigDecimal alicuotaPct,
        EstadoOcupacion estadoOcupacion,
        @Size(max = 700) String descripcion,
        EstadoRegistro estado
) {}
