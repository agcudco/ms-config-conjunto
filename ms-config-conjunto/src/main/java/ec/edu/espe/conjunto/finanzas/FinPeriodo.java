package ec.edu.espe.conjunto.finanzas;

import ec.edu.espe.conjunto.entity.BaseEntity;
import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.UUID;

@Entity
@Table(name="fin_periodos", uniqueConstraints={@UniqueConstraint(columnNames={"conjunto_id","mes"})})
public class FinPeriodo extends BaseEntity {
 @Column(nullable=false) public UUID conjuntoId;
 @Column(nullable=false,length=7) public String mes;
 @Column(nullable=false) public UUID presupuestoId;
 @Column(nullable=false) public boolean cerrado;
 @Column(precision=14,scale=2) public BigDecimal ingresos;
 @Column(precision=14,scale=2) public BigDecimal reserva;
 @Column(precision=14,scale=2) public BigDecimal comun;
 public LocalDate fechaCierre;
}
