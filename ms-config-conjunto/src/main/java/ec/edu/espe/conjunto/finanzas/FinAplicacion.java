package ec.edu.espe.conjunto.finanzas;

import ec.edu.espe.conjunto.entity.BaseEntity;
import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.UUID;

@Entity
@Table(name="fin_aplicaciones", uniqueConstraints={@UniqueConstraint(columnNames={"pago_id","cargo_id"})})
public class FinAplicacion extends BaseEntity {
 @Column(nullable=false) public UUID pagoId;
 @Column(nullable=false) public UUID cargoId;
 @Column(nullable=false) public LocalDate fechaAplicacion;
 @Column(nullable=false,precision=14,scale=2) public BigDecimal monto;
}
