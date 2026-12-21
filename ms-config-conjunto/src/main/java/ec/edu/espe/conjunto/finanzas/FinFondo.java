package ec.edu.espe.conjunto.finanzas;

import ec.edu.espe.conjunto.entity.BaseEntity;
import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.UUID;

@Entity
@Table(name="fin_fondos")
public class FinFondo extends BaseEntity {
 @Column(nullable=false) public UUID conjuntoId;
 @Column(nullable=false,length=7) public String mes;
 @Column(nullable=false,length=20) public String fondo;
 @Column(nullable=false,precision=14,scale=2) public BigDecimal monto;
 @Column(nullable=false,length=200) public String concepto;
 @Column(length=180) public String acta;
}
