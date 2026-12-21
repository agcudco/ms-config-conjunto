package ec.edu.espe.conjunto.finanzas;

import ec.edu.espe.conjunto.entity.BaseEntity;
import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.UUID;

@Entity
@Table(name="fin_acuerdos")
public class FinAcuerdo extends BaseEntity {
 @Column(nullable=false) public UUID conjuntoId;
 @Column(nullable=false) public UUID unidadId;
 @Column(nullable=false,precision=14,scale=2) public BigDecimal saldoInicial;
 @Column(nullable=false) public LocalDate inicio;
 @Column(nullable=false) public int cuotas;
 @Column(nullable=false,length=180) public String referencia;
 @Column(nullable=false,length=20) public String situacion;

}
