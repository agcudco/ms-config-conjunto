package ec.edu.espe.conjunto.entity;

import jakarta.persistence.*;
import java.time.LocalDate;
import java.util.UUID;
import lombok.Getter;
import lombok.Setter;

@Getter @Setter @Entity @Table(name = "vehiculos_residentes")
public class Vehiculo extends BaseEntity {
    @ManyToOne(fetch = FetchType.LAZY, optional = false) @JoinColumn(name = "unidad_id", nullable = false)
    private UnidadInmobiliaria unidad;
    @Column(nullable = false) private UUID personaId;
    @Column(nullable = false, length = 20) private String placa;
    // A nullable unique key ensures one active registration even under concurrent requests.
    @Column(unique = true, length = 20) private String placaActiva;
    @Column(nullable = false, length = 80) private String marca;
    @Column(nullable = false, length = 50) private String color;
    @Column(nullable = false, length = 50) private String tipo;
    @Column(nullable = false) private LocalDate fechaInicio;
    private LocalDate fechaFin;
    @Column(length = 500) private String motivoCierre;
}
