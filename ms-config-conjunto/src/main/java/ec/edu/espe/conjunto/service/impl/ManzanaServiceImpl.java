package ec.edu.espe.conjunto.service.impl;

import ec.edu.espe.conjunto.dto.ManzanaRespuesta;
import ec.edu.espe.conjunto.dto.ManzanaSolicitud;
import ec.edu.espe.conjunto.entity.ConjuntoHabitacional;
import ec.edu.espe.conjunto.entity.Etapa;
import ec.edu.espe.conjunto.entity.Manzana;
import ec.edu.espe.conjunto.repository.ManzanaRepository;
import ec.edu.espe.conjunto.service.ManzanaService;
import jakarta.persistence.EntityManager;
import org.springframework.stereotype.Service;

@Service
public class ManzanaServiceImpl extends CrudServiceImpl<Manzana, ManzanaSolicitud, ManzanaRespuesta>
        implements ManzanaService {
    public ManzanaServiceImpl(ManzanaRepository repository, EntityManager entityManager) {
        super(repository, entityManager, Manzana.class);
    }

    @Override
    protected Manzana nuevaEntidad() {
        return new Manzana();
    }

    @Override
    protected void aplicar(Manzana entidad, ManzanaSolicitud solicitud) {
        ConjuntoHabitacional conjunto = buscar(ConjuntoHabitacional.class, solicitud.conjuntoId());
        Etapa etapa = buscar(Etapa.class, solicitud.etapaId());
        validarRelacion(conjunto, etapa == null ? conjunto : etapa.getConjunto(), "La etapa debe pertenecer al conjunto");

        entidad.setConjunto(conjunto);
        entidad.setEtapa(etapa);
        entidad.setCodigo(solicitud.codigo().trim());
        entidad.setNombre(solicitud.nombre() == null ? null : solicitud.nombre().trim());
        entidad.setDescripcion(solicitud.descripcion() == null ? null : solicitud.descripcion().trim());
        if (solicitud.estado() != null) entidad.setEstado(solicitud.estado());
    }

    @Override
    protected ManzanaRespuesta respuesta(Manzana entidad) {
        return new ManzanaRespuesta(
                entidad.getId(),
                idDe(entidad.getConjunto()),
                idDe(entidad.getEtapa()),
                entidad.getCodigo(),
                entidad.getNombre(),
                entidad.getDescripcion(),
                entidad.getEstado(), entidad.getCreatedAt(), entidad.getUpdatedAt(), entidad.getVersion());
    }
}
