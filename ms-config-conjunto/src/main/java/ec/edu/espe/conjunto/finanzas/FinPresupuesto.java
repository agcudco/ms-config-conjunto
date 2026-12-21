package ec.edu.espe.conjunto.finanzas;

import ec.edu.espe.conjunto.entity.BaseEntity;
import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.UUID;

@Entity
@Table(name="fin_presupuestos", uniqueConstraints={@UniqueConstraint(columnNames={"conjunto_id","anio"})})
public class FinPresupuesto extends BaseEntity {
 @Column(nullable=false) public UUID conjuntoId;
 @Column(nullable=false) public int anio;
 @Column(nullable=false,length=160) public String acta;
 @Column(nullable=false,precision=14,scale=2) public BigDecimal total;
 @Column(nullable=false,precision=7,scale=4) public BigDecimal reservaPct;
 @Column(nullable=false,precision=7,scale=4) public BigDecimal moraPct;
 @Column(nullable=false) public boolean automatico;
 @Column(nullable=false) public int vencimientoDia;
}
