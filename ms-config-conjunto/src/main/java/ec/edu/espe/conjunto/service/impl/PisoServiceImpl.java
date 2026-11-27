package ec.edu.espe.conjunto.service.impl;

import ec.edu.espe.conjunto.dto.PisoRespuesta;
import ec.edu.espe.conjunto.dto.PisoSolicitud;
import ec.edu.espe.conjunto.entity.Bloque;
import ec.edu.espe.conjunto.entity.Piso;
import ec.edu.espe.conjunto.repository.PisoRepository;
import ec.edu.espe.conjunto.service.PisoService;
import jakarta.persistence.EntityManager;
import org.springframework.stereotype.Service;

@Service
public class PisoServiceImpl extends CrudServiceImpl<Piso, PisoSolicitud, PisoRespuesta>
        implements PisoService {
    public PisoServiceImpl(PisoRepository repository, EntityManager entityManager) {
        super(repository, entityManager, Piso.class);
    }

    @Override
    protected Piso nuevaEntidad() {
        return new Piso();
    }

    @Override
    protected void aplicar(Piso entidad, PisoSolicitud solicitud) {
        Bloque bloque = buscar(Bloque.class, solicitud.bloqueId());
        entidad.setBloque(bloque);
        entidad.setNumeroNivel(solicitud.numeroNivel());
        entidad.setCodigo(solicitud.codigo() == null ? null : solicitud.codigo().trim());
        entidad.setDescripcion(solicitud.descripcion() == null ? null : solicitud.descripcion().trim());
        if (solicitud.estado() != null) entidad.setEstado(solicitud.estado());
    }

    @Override
    protected PisoRespuesta respuesta(Piso entidad) {
        return new PisoRespuesta(
                entidad.getId(),
                idDe(entidad.getBloque()),
                entidad.getNumeroNivel(),
                entidad.getCodigo(),
                entidad.getDescripcion(),
                entidad.getEstado(), entidad.getCreatedAt(), entidad.getUpdatedAt(), entidad.getVersion());
    }
}
