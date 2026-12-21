package ec.edu.espe.conjunto.finanzas;

import ec.edu.espe.conjunto.entity.BaseEntity;
import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.UUID;

@Entity
@Table(name="fin_partidas", uniqueConstraints={@UniqueConstraint(columnNames={"presupuesto_id","rubro_id"})})
public class FinPartida extends BaseEntity {
 @Column(nullable=false) public UUID presupuestoId;
 @Column(nullable=false) public UUID rubroId;
 @Column(nullable=false,precision=14,scale=2) public BigDecimal monto;
}
