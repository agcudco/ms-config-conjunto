package ec.edu.espe.conjunto.service.impl;

import ec.edu.espe.conjunto.dto.AsignacionAnexoRespuesta;
import ec.edu.espe.conjunto.dto.AsignacionAnexoSolicitud;
import ec.edu.espe.conjunto.entity.Anexo;
import ec.edu.espe.conjunto.entity.AsignacionAnexo;
import ec.edu.espe.conjunto.entity.UnidadInmobiliaria;
import ec.edu.espe.conjunto.repository.AsignacionAnexoRepository;
import ec.edu.espe.conjunto.service.AsignacionAnexoService;
import jakarta.persistence.EntityManager;
import org.springframework.stereotype.Service;

@Service
public class AsignacionAnexoServiceImpl extends CrudServiceImpl<AsignacionAnexo, AsignacionAnexoSolicitud, AsignacionAnexoRespuesta>
        implements AsignacionAnexoService {
    public AsignacionAnexoServiceImpl(AsignacionAnexoRepository repository, EntityManager entityManager) {
        super(repository, entityManager, AsignacionAnexo.class);
    }

    @Override
    protected AsignacionAnexo nuevaEntidad() {
        return new AsignacionAnexo();
    }

    @Override
    protected void aplicar(AsignacionAnexo entidad, AsignacionAnexoSolicitud solicitud) {
        Anexo anexo = buscar(Anexo.class, solicitud.anexoId());
        UnidadInmobiliaria unidad = buscar(UnidadInmobiliaria.class, solicitud.unidadId());
        validarRelacion(anexo.getConjunto(), unidad.getConjunto(), "El anexo y la unidad deben pertenecer al mismo conjunto");
        validarFechas(solicitud.fechaInicio(), solicitud.fechaFin());

        entidad.setAnexo(anexo);
        entidad.setUnidad(unidad);
        entidad.setFechaInicio(solicitud.fechaInicio());
        entidad.setFechaFin(solicitud.fechaFin());
        if (solicitud.estado() != null) entidad.setEstado(solicitud.estado());
    }

    @Override
    protected AsignacionAnexoRespuesta respuesta(AsignacionAnexo entidad) {
        return new AsignacionAnexoRespuesta(
                entidad.getId(),
                idDe(entidad.getAnexo()),
                idDe(entidad.getUnidad()),
                entidad.getFechaInicio(),
                entidad.getFechaFin(),
                entidad.getEstado(), entidad.getCreatedAt(), entidad.getUpdatedAt(), entidad.getVersion());
    }
}
