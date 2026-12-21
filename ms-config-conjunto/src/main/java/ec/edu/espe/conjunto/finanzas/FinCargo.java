package ec.edu.espe.conjunto.finanzas;

import ec.edu.espe.conjunto.entity.BaseEntity;
import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.UUID;

@Entity
@Table(name="fin_cargos", uniqueConstraints={@UniqueConstraint(columnNames={"unidad_id","clave"})})
public class FinCargo extends BaseEntity {
 @Column(nullable=false) public UUID conjuntoId;
 @Column(nullable=false) public UUID unidadId;
 @Column(nullable=false,length=100) public String clave;
 @Column(nullable=false,length=7) public String mes;
 @Column(nullable=false,length=20) public String tipo;
 @Column(nullable=false,length=160) public String concepto;
 @Column(length=180) public String acta;
 @Column(nullable=false) public LocalDate vence;
 @Column(nullable=false,precision=14,scale=2) public BigDecimal monto;
 @Column(nullable=false,precision=14,scale=2) public BigDecimal mora=BigDecimal.ZERO;
 @Column(nullable=false,precision=14,scale=2) public BigDecimal abonado=BigDecimal.ZERO;
 @Column(nullable=false,precision=7,scale=4) public BigDecimal moraPct=BigDecimal.ZERO;
}
