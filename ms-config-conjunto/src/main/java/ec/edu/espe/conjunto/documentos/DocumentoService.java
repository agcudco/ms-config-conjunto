package ec.edu.espe.conjunto.documentos;
import ec.edu.espe.conjunto.finanzas.FinanzasService;
import ec.edu.espe.conjunto.entity.UnidadInmobiliaria;
import ec.edu.espe.conjunto.enums.EstadoRegistro;
import jakarta.persistence.*;
import java.util.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.http.HttpStatus;

@Service @Transactional
public class DocumentoService {
 private final EntityManager em; private final FinanzasService fin;
 public DocumentoService(EntityManager em,FinanzasService fin){this.em=em;this.fin=fin;}
 private void acceso(UUID unidad,UUID user,boolean admin){if(!admin)fin.cuenta(unidad,user,false);else if(em.find(UnidadInmobiliaria.class,unidad)==null)throw new ResponseStatusException(HttpStatus.NOT_FOUND);}
 private ResponseStatusException invalido(){return new ResponseStatusException(HttpStatus.BAD_REQUEST,"Archivo o metadatos inválidos");}
 public record Carga(String nombre,String descripcion,String categoria,String mime,String contenido){}
 public record Vista(UUID id,String nombre,String descripcion,String categoria,String mime,int tamano,boolean compartido,UUID autorId,java.time.LocalDateTime fecha){}
 private Vista vista(DocumentoVivienda d){return new Vista(d.getId(),d.nombre,d.descripcion,d.categoria,d.mime,d.tamano,d.compartido,d.autorId,d.getCreatedAt());}
 @Transactional(readOnly=true)
 public List<Vista> listar(UUID unidad,UUID user,boolean admin){acceso(unidad,user,admin);return em.createQuery("select d from DocumentoVivienda d where d.unidadId=:u and d.deletedAt is null and d.estado=:e order by d.createdAt desc",DocumentoVivienda.class).setParameter("u",unidad).setParameter("e",EstadoRegistro.ACTIVO).getResultList().stream().filter(d->admin||d.compartido||user.equals(d.autorId)).map(this::vista).toList();}
 public Vista cargar(UUID unidad,UUID user,boolean admin,Carga c){
  acceso(unidad,user,admin);
  if(c==null||c.nombre()==null||c.nombre().isBlank()||c.nombre().length()>180||c.categoria()==null||!Set.of("CONTRATO","CERTIFICADO","COMPROBANTE","IMAGEN","OTRO").contains(c.categoria())||(c.descripcion()!=null&&c.descripcion().length()>500)||c.contenido()==null||c.contenido().length()>6990508)throw invalido();
  byte[] b;try{b=Base64.getDecoder().decode(c.contenido());}catch(IllegalArgumentException e){throw invalido();}
  boolean ok=b.length>=8 && switch(c.mime()==null?"":c.mime()){
   case "application/pdf" -> b[0]==37&&b[1]==80&&b[2]==68&&b[3]==70&&b[4]==45;
   case "image/png" -> (b[0]&255)==137&&b[1]==80&&b[2]==78&&b[3]==71&&b[4]==13&&b[5]==10&&b[6]==26&&b[7]==10;
   case "image/jpeg" -> (b[0]&255)==255&&(b[1]&255)==216&&(b[2]&255)==255;
   case "image/webp" -> b.length>=12&&b[0]==82&&b[1]==73&&b[2]==70&&b[3]==70&&b[8]==87&&b[9]==69&&b[10]==66&&b[11]==80;
   default -> false;
  };
  if(!ok||b.length>5242880)throw invalido();
  var d=new DocumentoVivienda();d.unidadId=unidad;d.autorId=user;d.compartido=admin;d.nombre=c.nombre().replaceAll("[\\p{Cntrl}/\\\\]","_");d.descripcion=c.descripcion();d.categoria=c.categoria();d.mime=c.mime();d.tamano=b.length;d.contenido=b;em.persist(d);return vista(d);
 }
 private DocumentoVivienda obtener(UUID id,UUID user,boolean admin){
  var d=em.find(DocumentoVivienda.class,id);if(d==null||d.getDeletedAt()!=null)throw new ResponseStatusException(HttpStatus.NOT_FOUND);
  acceso(d.unidadId,user,admin);if(!admin&&!d.compartido&&!user.equals(d.autorId))throw new ResponseStatusException(HttpStatus.FORBIDDEN);return d;
 }
 @Transactional(readOnly=true) public DocumentoVivienda archivo(UUID id,UUID user,boolean admin){return obtener(id,user,admin);}
 public void editar(UUID id,UUID user,boolean admin,String nombre,String descripcion){var d=obtener(id,user,admin);if(!admin&&!user.equals(d.autorId))throw new ResponseStatusException(HttpStatus.FORBIDDEN);if(nombre==null||nombre.isBlank()||nombre.length()>180||(descripcion!=null&&descripcion.length()>500))throw invalido();d.nombre=nombre.replaceAll("[\\p{Cntrl}/\\\\]","_");d.descripcion=descripcion;}
 public void eliminar(UUID id,UUID user,boolean admin){var d=obtener(id,user,admin);if(!admin&&!user.equals(d.autorId))throw new ResponseStatusException(HttpStatus.FORBIDDEN);d.setDeletedAt(java.time.LocalDateTime.now());d.setEstado(EstadoRegistro.INACTIVO);}
}
