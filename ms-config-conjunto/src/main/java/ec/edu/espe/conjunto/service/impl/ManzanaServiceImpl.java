package ec.edu.espe.conjunto.service.impl;

import ec.edu.espe.conjunto.dto.ManzanaRespuesta;
import ec.edu.espe.conjunto.dto.ManzanaSolicitud;
import ec.edu.espe.conjunto.entity.ConjuntoHabitacional;
import ec.edu.espe.conjunto.entity.Etapa;
import ec.edu.espe.conjunto.entity.Manzana;
import ec.edu.espe.conjunto.repository.ManzanaRepository;
import ec.edu.espe.conjunto.service.ManzanaService;
import jakarta.persistence.EntityManager;
import jakarta.persistence.LockModeType;
import ec.edu.espe.conjunto.exception.ReglaNegocioException;
import java.util.Locale;
import java.util.regex.Pattern;
import org.springframework.stereotype.Service;

@Service
public class ManzanaServiceImpl extends CrudServiceImpl<Manzana, ManzanaSolicitud, ManzanaRespuesta>
        implements ManzanaService {
    private final ManzanaRepository manzanas;
    private final EntityManager entityManager;
    public ManzanaServiceImpl(ManzanaRepository repository, EntityManager entityManager) {
        super(repository, entityManager, Manzana.class);
        this.manzanas = repository;
        this.entityManager = entityManager;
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

        String nombre = solicitud.nombre() == null ? "" : solicitud.nombre().trim();
        if (entidad.getId() == null) {
            if (etapa == null) throw new ReglaNegocioException("Seleccione una etapa");
            if (!Pattern.matches("[A-Z]{1,3}|[1-9][0-9]{0,2}", nombre)) {
                throw new ReglaNegocioException("Ingrese de una a tres letras mayúsculas o un número entre 1 y 999");
            }
            var match = Pattern.compile("(?:ETP-|E)([0-9]{1,3})", Pattern.CASE_INSENSITIVE).matcher(etapa.getCodigo());
            if (!match.matches()) throw new ReglaNegocioException("El código de la etapa no permite generar el código de manzana");
            entityManager.lock(etapa, LockModeType.PESSIMISTIC_WRITE);
            boolean letra = nombre.matches("[A-Z]{1,3}");
            int numero = letra ? valorLetras(nombre) : Integer.parseInt(nombre);
            int mayor = 0;
            for (Manzana previa : manzanas.todasPorEtapa(etapa.getId())) {
                String valor = previa.getNombre() == null ? "" : previa.getNombre().trim();
                if (letra && valor.matches("[A-Z]{1,3}")) mayor = Math.max(mayor, valorLetras(valor));
                if (!letra && valor.matches("[1-9][0-9]{0,2}")) mayor = Math.max(mayor, Integer.parseInt(valor));
            }
            if (numero != mayor + 1) throw new ReglaNegocioException("El nombre debe seguir la secuencia de la etapa");
            entidad.setConjunto(conjunto);
            entidad.setEtapa(etapa);
            entidad.setCodigo(String.format(Locale.ROOT, "ETP%03dMZN%s", Integer.parseInt(match.group(1)),
                    letra ? "0".repeat(3 - nombre.length()) + nombre : String.format(Locale.ROOT, "%03d", numero)));
            entidad.setNombre(nombre);
        } else {
            if (!conjunto.getId().equals(idDe(entidad.getConjunto())) || !java.util.Objects.equals(idDe(etapa), idDe(entidad.getEtapa())))
                throw new ReglaNegocioException("No se puede cambiar la ubicación de una manzana");
        }
        entidad.setDescripcion(solicitud.descripcion() == null ? null : solicitud.descripcion().trim());
        if (solicitud.estado() != null) entidad.setEstado(solicitud.estado());
    }

    private static int valorLetras(String texto) {
        int valor = 0;
        for (char letra : texto.toCharArray()) valor = valor * 26 + letra - 'A' + 1;
        return valor;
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
