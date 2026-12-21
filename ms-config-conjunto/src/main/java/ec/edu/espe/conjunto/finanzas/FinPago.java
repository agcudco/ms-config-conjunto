package ec.edu.espe.conjunto.finanzas;

import ec.edu.espe.conjunto.entity.BaseEntity;
import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.UUID;

@Entity
@Table(name="fin_pagos", uniqueConstraints={@UniqueConstraint(columnNames={"conjunto_id","recibo"}),@UniqueConstraint(columnNames={"conjunto_id","referencia_unica"})})
public class FinPago extends BaseEntity {
 @Column(nullable=false) public UUID conjuntoId;
 @Column(nullable=false) public UUID unidadId;
 @Column(nullable=false) public UUID solicitante;
 @Column(nullable=false,precision=14,scale=2) public BigDecimal monto;
 @Column(nullable=false,precision=14,scale=2) public BigDecimal disponible;
 @Column(nullable=false,length=20) public String metodo;
 @Column(length=120) public String referencia;
 @Column(length=120) public String referenciaUnica;
 @Column(nullable=false,length=20) public String situacion;
 @Column(length=45) public String recibo;
 @Column(nullable=false) public LocalDate fecha;
 public LocalDate fechaAprobacion;
 public UUID revisor;
 @Column(length=300) public String motivo;
 @Column(length=70) public String mime;
 @com.fasterxml.jackson.annotation.JsonIgnore @Basic(fetch=FetchType.LAZY) @Column(columnDefinition="bytea") public byte[] comprobante;
}
