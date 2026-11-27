package ec.edu.espe.conjunto.service.impl;

import ec.edu.espe.conjunto.dto.EtapaRespuesta;
import ec.edu.espe.conjunto.dto.EtapaSolicitud;
import ec.edu.espe.conjunto.entity.ConjuntoHabitacional;
import ec.edu.espe.conjunto.entity.Etapa;
import ec.edu.espe.conjunto.repository.EtapaRepository;
import ec.edu.espe.conjunto.service.EtapaService;
import jakarta.persistence.EntityManager;
import org.springframework.stereotype.Service;

@Service
public class EtapaServiceImpl extends CrudServiceImpl<Etapa, EtapaSolicitud, EtapaRespuesta>
        implements EtapaService {
    public EtapaServiceImpl(EtapaRepository repository, EntityManager entityManager) {
        super(repository, entityManager, Etapa.class);
    }

    @Override
    protected Etapa nuevaEntidad() {
        return new Etapa();
    }

    @Override
    protected void aplicar(Etapa entidad, EtapaSolicitud solicitud) {
        ConjuntoHabitacional conjunto = buscar(ConjuntoHabitacional.class, solicitud.conjuntoId());
        entidad.setConjunto(conjunto);
        entidad.setCodigo(solicitud.codigo().trim());
        entidad.setNombre(solicitud.nombre().trim());
        entidad.setDescripcion(solicitud.descripcion() == null ? null : solicitud.descripcion().trim());
        if (solicitud.estado() != null) entidad.setEstado(solicitud.estado());
    }

    @Override
    protected EtapaRespuesta respuesta(Etapa entidad) {
        return new EtapaRespuesta(
                entidad.getId(),
                idDe(entidad.getConjunto()),
                entidad.getCodigo(),
                entidad.getNombre(),
                entidad.getDescripcion(),
                entidad.getEstado(), entidad.getCreatedAt(), entidad.getUpdatedAt(), entidad.getVersion());
    }
}
