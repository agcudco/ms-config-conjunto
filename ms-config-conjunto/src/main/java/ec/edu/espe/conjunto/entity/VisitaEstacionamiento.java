package ec.edu.espe.conjunto.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;
import lombok.Getter;
import lombok.Setter;

@Getter @Setter @Entity @Table(name = "visitas_estacionamiento")
public class VisitaEstacionamiento extends BaseEntity {
    @ManyToOne(fetch = FetchType.LAZY, optional = false) @JoinColumn(name = "unidad_id", nullable = false)
    private UnidadInmobiliaria unidad;
    @Column(nullable = false, length = 20) private String placa;
    @Column(nullable = false, length = 150) private String visitante;
    @Column(nullable = false) private LocalDateTime fechaInicio;
    @Column(nullable = false) private LocalDateTime fechaFin;
    @Column(nullable = false) private boolean autorizacionProlongada;
    @Column(length = 500) private String motivo;
    @Column(length = 500) private String motivoCierre;
}
