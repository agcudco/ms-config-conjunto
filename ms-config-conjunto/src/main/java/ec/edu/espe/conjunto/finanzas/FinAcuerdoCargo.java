package ec.edu.espe.conjunto.finanzas;
import ec.edu.espe.conjunto.entity.BaseEntity;
import jakarta.persistence.*;
import java.math.BigDecimal;
import java.util.UUID;
@Entity
@Table(name="fin_acuerdo_cargos",uniqueConstraints=@UniqueConstraint(columnNames={"acuerdo_id","cargo_id"}))
public class FinAcuerdoCargo extends BaseEntity {
 @Column(nullable=false) public UUID acuerdoId;
 @Column(nullable=false) public UUID cargoId;
 @Column(nullable=false,precision=14,scale=2) public BigDecimal saldoInicial;
 @Column(nullable=false,precision=14,scale=2) public BigDecimal abonadoInicial;
}
