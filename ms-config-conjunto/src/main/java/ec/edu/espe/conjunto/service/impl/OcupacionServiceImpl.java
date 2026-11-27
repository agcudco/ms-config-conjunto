package ec.edu.espe.conjunto.service.impl;

import ec.edu.espe.conjunto.dto.OcupacionRespuesta;
import ec.edu.espe.conjunto.dto.OcupacionSolicitud;
import ec.edu.espe.conjunto.entity.Ocupacion;
import ec.edu.espe.conjunto.entity.UnidadInmobiliaria;
import ec.edu.espe.conjunto.repository.OcupacionRepository;
import ec.edu.espe.conjunto.service.OcupacionService;
import jakarta.persistence.EntityManager;
import org.springframework.stereotype.Service;

@Service
public class OcupacionServiceImpl extends CrudServiceImpl<Ocupacion, OcupacionSolicitud, OcupacionRespuesta>
        implements OcupacionService {
    public OcupacionServiceImpl(OcupacionRepository repository, EntityManager entityManager) {
        super(repository, entityManager, Ocupacion.class);
    }

    @Override
    protected Ocupacion nuevaEntidad() {
        return new Ocupacion();
    }

    @Override
    protected void aplicar(Ocupacion entidad, OcupacionSolicitud solicitud) {
        UnidadInmobiliaria unidad = buscar(UnidadInmobiliaria.class, solicitud.unidadId());
        validarFechas(solicitud.fechaInicio(), solicitud.fechaFin());

        entidad.setUnidad(unidad);
        entidad.setPersonaId(solicitud.personaId());
        entidad.setTipoOcupacion(solicitud.tipoOcupacion());
        entidad.setFechaInicio(solicitud.fechaInicio());
        entidad.setFechaFin(solicitud.fechaFin());
        if (solicitud.estado() != null) entidad.setEstado(solicitud.estado());
    }

    @Override
    protected OcupacionRespuesta respuesta(Ocupacion entidad) {
        return new OcupacionRespuesta(
                entidad.getId(),
                idDe(entidad.getUnidad()),
                entidad.getPersonaId(),
                entidad.getTipoOcupacion(),
                entidad.getFechaInicio(),
                entidad.getFechaFin(),
                entidad.getEstado(), entidad.getCreatedAt(), entidad.getUpdatedAt(), entidad.getVersion());
    }
}
