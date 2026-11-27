package ec.edu.espe.conjunto.service.impl;

import ec.edu.espe.conjunto.dto.AreaComunRespuesta;
import ec.edu.espe.conjunto.dto.AreaComunSolicitud;
import ec.edu.espe.conjunto.entity.AreaComun;
import ec.edu.espe.conjunto.entity.ConjuntoHabitacional;
import ec.edu.espe.conjunto.repository.AreaComunRepository;
import ec.edu.espe.conjunto.service.AreaComunService;
import jakarta.persistence.EntityManager;
import org.springframework.stereotype.Service;

@Service
public class AreaComunServiceImpl extends CrudServiceImpl<AreaComun, AreaComunSolicitud, AreaComunRespuesta>
        implements AreaComunService {
    public AreaComunServiceImpl(AreaComunRepository repository, EntityManager entityManager) {
        super(repository, entityManager, AreaComun.class);
    }

    @Override
    protected AreaComun nuevaEntidad() {
        return new AreaComun();
    }

    @Override
    protected void aplicar(AreaComun entidad, AreaComunSolicitud solicitud) {
        ConjuntoHabitacional conjunto = buscar(ConjuntoHabitacional.class, solicitud.conjuntoId());
        entidad.setConjunto(conjunto);
        entidad.setCodigo(solicitud.codigo().trim());
        entidad.setNombre(solicitud.nombre().trim());
        entidad.setTipoArea(solicitud.tipoArea());
        entidad.setDescripcion(solicitud.descripcion() == null ? null : solicitud.descripcion().trim());
        entidad.setCapacidadPersonas(solicitud.capacidadPersonas());
        if (solicitud.estado() != null) entidad.setEstado(solicitud.estado());
    }

    @Override
    protected AreaComunRespuesta respuesta(AreaComun entidad) {
        return new AreaComunRespuesta(
                entidad.getId(),
                idDe(entidad.getConjunto()),
                entidad.getCodigo(),
                entidad.getNombre(),
                entidad.getTipoArea(),
                entidad.getDescripcion(),
                entidad.getCapacidadPersonas(),
                entidad.getEstado(), entidad.getCreatedAt(), entidad.getUpdatedAt(), entidad.getVersion());
    }
}
