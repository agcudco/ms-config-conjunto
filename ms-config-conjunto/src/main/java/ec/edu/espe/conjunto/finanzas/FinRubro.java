package ec.edu.espe.conjunto.finanzas;

import ec.edu.espe.conjunto.entity.BaseEntity;
import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.UUID;

@Entity
@Table(name="fin_rubros", uniqueConstraints={@UniqueConstraint(columnNames={"conjunto_id","codigo"})})
public class FinRubro extends BaseEntity {
 @Column(nullable=false) public UUID conjuntoId;
 @Column(nullable=false,length=40) public String codigo;
 @Column(nullable=false,length=160) public String nombre;
 @Column(nullable=false,length=20) public String tipo;
 @Column(length=250) public String referencia;
}
