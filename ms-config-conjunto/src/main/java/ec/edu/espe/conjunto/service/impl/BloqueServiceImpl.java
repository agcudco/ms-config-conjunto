package ec.edu.espe.conjunto.service.impl;

import ec.edu.espe.conjunto.dto.BloqueRespuesta;
import ec.edu.espe.conjunto.dto.BloqueSolicitud;
import ec.edu.espe.conjunto.entity.Bloque;
import ec.edu.espe.conjunto.entity.ConjuntoHabitacional;
import ec.edu.espe.conjunto.entity.Etapa;
import ec.edu.espe.conjunto.entity.Manzana;
import ec.edu.espe.conjunto.repository.BloqueRepository;
import ec.edu.espe.conjunto.service.BloqueService;
import jakarta.persistence.EntityManager;
import org.springframework.stereotype.Service;

@Service
public class BloqueServiceImpl extends CrudServiceImpl<Bloque, BloqueSolicitud, BloqueRespuesta>
        implements BloqueService {
    public BloqueServiceImpl(BloqueRepository repository, EntityManager entityManager) {
        super(repository, entityManager, Bloque.class);
    }

    @Override
    protected Bloque nuevaEntidad() {
        return new Bloque();
    }

    @Override
    protected void aplicar(Bloque entidad, BloqueSolicitud solicitud) {
        ConjuntoHabitacional conjunto = buscar(ConjuntoHabitacional.class, solicitud.conjuntoId());
        Etapa etapa = buscar(Etapa.class, solicitud.etapaId());
        Manzana manzana = buscar(Manzana.class, solicitud.manzanaId());
        if (etapa != null) validarRelacion(conjunto, etapa.getConjunto(), "La etapa debe pertenecer al conjunto");
        if (manzana != null) {
            validarRelacion(conjunto, manzana.getConjunto(), "La manzana debe pertenecer al conjunto");
            validarRelacion(etapa, manzana.getEtapa(), "La manzana debe pertenecer a la etapa indicada");
        }

        entidad.setConjunto(conjunto);
        entidad.setEtapa(etapa);
        entidad.setManzana(manzana);
        entidad.setCodigo(solicitud.codigo().trim());
        entidad.setNombre(solicitud.nombre() == null ? null : solicitud.nombre().trim());
        entidad.setTipoBloque(solicitud.tipoBloque());
        entidad.setDescripcion(solicitud.descripcion() == null ? null : solicitud.descripcion().trim());
        if (solicitud.estado() != null) entidad.setEstado(solicitud.estado());
    }

    @Override
    protected BloqueRespuesta respuesta(Bloque entidad) {
        return new BloqueRespuesta(
                entidad.getId(),
                idDe(entidad.getConjunto()),
                idDe(entidad.getEtapa()),
                idDe(entidad.getManzana()),
                entidad.getCodigo(),
                entidad.getNombre(),
                entidad.getTipoBloque(),
                entidad.getDescripcion(),
                entidad.getEstado(), entidad.getCreatedAt(), entidad.getUpdatedAt(), entidad.getVersion());
    }
}
