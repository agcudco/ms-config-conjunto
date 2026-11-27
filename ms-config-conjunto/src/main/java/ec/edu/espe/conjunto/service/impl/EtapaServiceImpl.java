package ec.edu.espe.conjunto.service.impl;

import ec.edu.espe.conjunto.dto.EtapaRespuesta;
import ec.edu.espe.conjunto.dto.EtapaSolicitud;
import ec.edu.espe.conjunto.entity.ConjuntoHabitacional;
import ec.edu.espe.conjunto.entity.Etapa;
import ec.edu.espe.conjunto.exception.ReglaNegocioException;
import ec.edu.espe.conjunto.repository.EtapaRepository;
import ec.edu.espe.conjunto.service.EtapaService;
import jakarta.persistence.EntityManager;
import jakarta.persistence.LockModeType;
import java.util.Locale;
import java.util.UUID;
import java.util.regex.Pattern;
import org.springframework.stereotype.Service;

@Service
public class EtapaServiceImpl extends CrudServiceImpl<Etapa, EtapaSolicitud, EtapaRespuesta>
        implements EtapaService {
    private static final Pattern CODIGO_SECUENCIAL = Pattern.compile("(?:ETP-|E)([0-9]{1,3})", Pattern.CASE_INSENSITIVE);
    private final EtapaRepository repository;
    private final EntityManager entityManager;

    public EtapaServiceImpl(EtapaRepository repository, EntityManager entityManager) {
        super(repository, entityManager, Etapa.class);
        this.repository = repository;
        this.entityManager = entityManager;
    }

    @Override
    public String siguienteCodigo(UUID conjuntoId) {
        buscar(ConjuntoHabitacional.class, conjuntoId);
        int mayor = repository.codigosDelConjunto(conjuntoId).stream()
                .map(CODIGO_SECUENCIAL::matcher)
                .filter(matcher -> matcher.matches())
                .mapToInt(matcher -> Integer.parseInt(matcher.group(1)))
                .max().orElse(0);
        if (mayor >= 999) throw new ReglaNegocioException("El conjunto alcanzó el límite de códigos de etapa");
        return String.format(Locale.ROOT, "ETP-%03d", mayor + 1);
    }

    @Override
    protected Etapa nuevaEntidad() {
        return new Etapa();
    }

    @Override
    protected void aplicar(Etapa entidad, EtapaSolicitud solicitud) {
        ConjuntoHabitacional conjunto = buscar(ConjuntoHabitacional.class, solicitud.conjuntoId());
        if (entidad.getId() == null) {
            entityManager.lock(conjunto, LockModeType.PESSIMISTIC_WRITE);
            String codigo = siguienteCodigo(conjunto.getId());
            entidad.setConjunto(conjunto);
            entidad.setCodigo(codigo);
            entidad.setNombre("Etapa " + Integer.parseInt(codigo.substring("ETP-".length())));
        } else if (!conjunto.getId().equals(idDe(entidad.getConjunto()))) {
            throw new ReglaNegocioException("No se puede cambiar el conjunto de una etapa");
        }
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
