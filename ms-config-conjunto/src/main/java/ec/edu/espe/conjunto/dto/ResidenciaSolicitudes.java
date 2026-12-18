package ec.edu.espe.conjunto.dto;

import ec.edu.espe.conjunto.enums.TipoOcupacion;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

public final class ResidenciaSolicitudes {
    private ResidenciaSolicitudes() {}
    public record Propietario(@NotNull UUID usuarioId, @NotNull @DecimalMin(value="0",inclusive=false) @DecimalMax("100") @Digits(integer=3,fraction=4) BigDecimal porcentaje) {}
    public record AltaTitular(@NotNull @Valid Propietario propietario, @NotNull LocalDate fechaInicio) {}
    public record Transferencia(@NotEmpty List<@NotNull @Valid Propietario> propietarios, @NotNull UUID mandatarioId, @NotBlank @Size(max=500) String motivo) {}
    public record AltaOcupacion(@NotNull UUID usuarioId, @NotNull TipoOcupacion tipo, @NotNull LocalDate fechaInicio, LocalDate fechaFin, @Size(max=200) String contrato, UUID responsableExpensasId) {}
    public record AltaVehiculo(@NotNull UUID usuarioId, @NotBlank @Size(max=20) String placa, @NotBlank @Size(max=80) String marca, @NotBlank @Size(max=50) String color, @NotBlank @Size(max=50) String tipo, @NotNull LocalDate fechaInicio) {}
    public record AltaAnexo(@NotNull UUID anexoId, @NotNull LocalDate fechaInicio, LocalDate fechaFin) {}
    public record AltaVisita(@NotBlank @Size(max=20) String placa, @NotBlank @Size(max=150) String visitante, @NotNull LocalDateTime fechaInicio, @NotNull LocalDateTime fechaFin, boolean autorizacionProlongada, @Size(max=500) String motivo) {}
    public record Cierre(@NotBlank @Size(max=500) String motivo) {}
}
