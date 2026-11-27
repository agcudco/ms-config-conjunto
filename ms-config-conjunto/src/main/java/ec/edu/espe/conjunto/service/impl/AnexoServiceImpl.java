package ec.edu.espe.conjunto.service.impl;

import ec.edu.espe.conjunto.dto.AnexoRespuesta;
import ec.edu.espe.conjunto.dto.AnexoSolicitud;
import ec.edu.espe.conjunto.entity.Anexo;
import ec.edu.espe.conjunto.entity.ConjuntoHabitacional;
import ec.edu.espe.conjunto.repository.AnexoRepository;
import ec.edu.espe.conjunto.service.AnexoService;
import jakarta.persistence.EntityManager;
import org.springframework.stereotype.Service;

@Service
public class AnexoServiceImpl extends CrudServiceImpl<Anexo, AnexoSolicitud, AnexoRespuesta>
        implements AnexoService {
    public AnexoServiceImpl(AnexoRepository repository, EntityManager entityManager) {
        super(repository, entityManager, Anexo.class);
    }

    @Override
    protected Anexo nuevaEntidad() {
        return new Anexo();
    }

    @Override
    protected void aplicar(Anexo entidad, AnexoSolicitud solicitud) {
        ConjuntoHabitacional conjunto = buscar(ConjuntoHabitacional.class, solicitud.conjuntoId());
        entidad.setConjunto(conjunto);
        entidad.setCodigo(solicitud.codigo().trim());
        entidad.setTipoAnexo(solicitud.tipoAnexo());
        entidad.setDescripcion(solicitud.descripcion() == null ? null : solicitud.descripcion().trim());
        if (solicitud.estado() != null) entidad.setEstado(solicitud.estado());
    }

    @Override
    protected AnexoRespuesta respuesta(Anexo entidad) {
        return new AnexoRespuesta(
                entidad.getId(),
                idDe(entidad.getConjunto()),
                entidad.getCodigo(),
                entidad.getTipoAnexo(),
                entidad.getDescripcion(),
                entidad.getEstado(), entidad.getCreatedAt(), entidad.getUpdatedAt(), entidad.getVersion());
    }
}
