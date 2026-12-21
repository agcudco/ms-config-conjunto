package ec.edu.espe.conjunto.documentos;
import ec.edu.espe.conjunto.entity.BaseEntity;
import jakarta.persistence.*;
import java.util.UUID;
import com.fasterxml.jackson.annotation.JsonIgnore;
@Entity @Table(name="documentos_vivienda")
public class DocumentoVivienda extends BaseEntity {
 @Column(nullable=false) public UUID unidadId;
 @Column(nullable=false) public UUID autorId;
 @Column(nullable=false) public boolean compartido;
 @Column(nullable=false,length=180) public String nombre;
 @Column(length=500) public String descripcion;
 @Column(nullable=false,length=40) public String categoria;
 @Column(nullable=false,length=50) public String mime;
 @Column(nullable=false) public int tamano;
 @JsonIgnore @Basic(fetch=FetchType.LAZY) @Column(nullable=false,columnDefinition="bytea") public byte[] contenido;
}
