package ec.edu.espe.conjunto.service.impl;

import ec.edu.espe.conjunto.dto.TitularidadRespuesta;
import ec.edu.espe.conjunto.dto.TitularidadSolicitud;
import ec.edu.espe.conjunto.entity.Titularidad;
import ec.edu.espe.conjunto.entity.UnidadInmobiliaria;
import ec.edu.espe.conjunto.repository.TitularidadRepository;
import ec.edu.espe.conjunto.service.TitularidadService;
import jakarta.persistence.EntityManager;
import org.springframework.stereotype.Service;

@Service
public class TitularidadServiceImpl extends CrudServiceImpl<Titularidad, TitularidadSolicitud, TitularidadRespuesta>
        implements TitularidadService {
    public TitularidadServiceImpl(TitularidadRepository repository, EntityManager entityManager) {
        super(repository, entityManager, Titularidad.class);
    }

    @Override
    protected Titularidad nuevaEntidad() {
        return new Titularidad();
    }

    @Override
    protected void aplicar(Titularidad entidad, TitularidadSolicitud solicitud) {
        UnidadInmobiliaria unidad = buscar(UnidadInmobiliaria.class, solicitud.unidadId());
        validarFechas(solicitud.fechaInicio(), solicitud.fechaFin());

        entidad.setUnidad(unidad);
        entidad.setPersonaId(solicitud.personaId());
        entidad.setPorcentaje(solicitud.porcentaje());
        entidad.setFechaInicio(solicitud.fechaInicio());
        entidad.setFechaFin(solicitud.fechaFin());
        if (solicitud.estado() != null) entidad.setEstado(solicitud.estado());
    }

    @Override
    protected TitularidadRespuesta respuesta(Titularidad entidad) {
        return new TitularidadRespuesta(
                entidad.getId(),
                idDe(entidad.getUnidad()),
                entidad.getPersonaId(),
                entidad.getPorcentaje(),
                entidad.getFechaInicio(),
                entidad.getFechaFin(),
                entidad.getEstado(), entidad.getCreatedAt(), entidad.getUpdatedAt(), entidad.getVersion());
    }
}
