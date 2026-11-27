package ec.edu.espe.conjunto.service.impl;

import ec.edu.espe.conjunto.dto.ConjuntoHabitacionalRespuesta;
import ec.edu.espe.conjunto.dto.ConjuntoHabitacionalSolicitud;
import ec.edu.espe.conjunto.entity.ConjuntoHabitacional;
import ec.edu.espe.conjunto.repository.ConjuntoHabitacionalRepository;
import ec.edu.espe.conjunto.service.ConjuntoHabitacionalService;
import jakarta.persistence.EntityManager;
import org.springframework.stereotype.Service;

@Service
public class ConjuntoHabitacionalServiceImpl extends CrudServiceImpl<ConjuntoHabitacional, ConjuntoHabitacionalSolicitud, ConjuntoHabitacionalRespuesta>
        implements ConjuntoHabitacionalService {
    public ConjuntoHabitacionalServiceImpl(ConjuntoHabitacionalRepository repository, EntityManager entityManager) {
        super(repository, entityManager, ConjuntoHabitacional.class);
    }

    @Override
    protected ConjuntoHabitacional nuevaEntidad() {
        return new ConjuntoHabitacional();
    }

    @Override
    protected void aplicar(ConjuntoHabitacional entidad, ConjuntoHabitacionalSolicitud solicitud) {

        entidad.setCodigo(solicitud.codigo().trim());
        entidad.setNombre(solicitud.nombre().trim());
        entidad.setDescripcion(solicitud.descripcion() == null ? null : solicitud.descripcion().trim());
        entidad.setDireccion(solicitud.direccion() == null ? null : solicitud.direccion().trim());
        entidad.setCategoriaProyecto(solicitud.categoriaProyecto());
        entidad.setTipoProyecto(solicitud.tipoProyecto());
        entidad.setRegimenPropiedad(solicitud.regimenPropiedad() == null ? null : solicitud.regimenPropiedad().trim());
        if (solicitud.estado() != null) entidad.setEstado(solicitud.estado());
    }

    @Override
    protected ConjuntoHabitacionalRespuesta respuesta(ConjuntoHabitacional entidad) {
        return new ConjuntoHabitacionalRespuesta(
                entidad.getId(),
                entidad.getCodigo(),
                entidad.getNombre(),
                entidad.getDescripcion(),
                entidad.getDireccion(),
                entidad.getCategoriaProyecto(),
                entidad.getTipoProyecto(),
                entidad.getRegimenPropiedad(),
                entidad.getEstado(), entidad.getCreatedAt(), entidad.getUpdatedAt(), entidad.getVersion());
    }
}
