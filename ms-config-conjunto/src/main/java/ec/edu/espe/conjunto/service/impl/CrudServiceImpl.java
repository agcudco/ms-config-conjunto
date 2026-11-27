package ec.edu.espe.conjunto.service.impl;

import ec.edu.espe.conjunto.dto.PaginaDto;
import ec.edu.espe.conjunto.entity.BaseEntity;
import ec.edu.espe.conjunto.enums.EstadoRegistro;
import ec.edu.espe.conjunto.exception.RecursoNoEncontradoException;
import ec.edu.espe.conjunto.exception.ReglaNegocioException;
import ec.edu.espe.conjunto.repository.RegistroRepository;
import ec.edu.espe.conjunto.service.CrudService;
import jakarta.persistence.EntityManager;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.UUID;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.transaction.annotation.Transactional;

@Transactional(readOnly = true)
public abstract class CrudServiceImpl<E extends BaseEntity, S, R> implements CrudService<S, R> {
    private final RegistroRepository<E> repository;
    private final EntityManager entityManager;
    private final Class<E> tipo;

    protected CrudServiceImpl(RegistroRepository<E> repository, EntityManager entityManager, Class<E> tipo) {
        this.repository = repository;
        this.entityManager = entityManager;
        this.tipo = tipo;
    }

    @Override
    public PaginaDto<R> listar(int pagina, int tamano) {
        if (pagina < 1 || tamano < 1 || tamano > 100) {
            throw new ReglaNegocioException("La página debe ser positiva y el tamaño debe estar entre 1 y 100");
        }
        var pageable = PageRequest.of(pagina - 1, tamano, Sort.by("createdAt").descending().and(Sort.by("id")));
        return PaginaDto.desde(repository.findAllByDeletedAtIsNull(pageable).map(this::respuesta));
    }

    @Override
    public R obtener(UUID id) {
        return respuesta(buscar(tipo, id));
    }

    @Override
    @Transactional
    public R crear(S solicitud) {
        E entidad = nuevaEntidad();
        aplicar(entidad, solicitud);
        return respuesta(repository.saveAndFlush(entidad));
    }

    @Override
    @Transactional
    public R actualizar(UUID id, S solicitud) {
        E entidad = buscar(tipo, id);
        aplicar(entidad, solicitud);
        return respuesta(repository.saveAndFlush(entidad));
    }

    @Override
    @Transactional
    public void eliminar(UUID id) {
        E entidad = buscar(tipo, id);
        entidad.setEstado(EstadoRegistro.INACTIVO);
        entidad.setDeletedAt(LocalDateTime.now());
        repository.saveAndFlush(entidad);
    }

    protected <T extends BaseEntity> T buscar(Class<T> clase, UUID id) {
        if (id == null) return null;
        T entidad = entityManager.find(clase, id);
        if (entidad == null || entidad.getDeletedAt() != null) {
            throw new RecursoNoEncontradoException(clase, id);
        }
        return entidad;
    }

    protected static UUID idDe(BaseEntity entidad) {
        return entidad == null ? null : entidad.getId();
    }

    protected static void validarRelacion(BaseEntity esperada, BaseEntity real, String mensaje) {
        if (esperada != null && !esperada.getId().equals(idDe(real))) {
            throw new ReglaNegocioException(mensaje);
        }
    }

    protected static void validarFechas(LocalDate inicio, LocalDate fin) {
        if (fin != null && fin.isBefore(inicio)) {
            throw new ReglaNegocioException("La fecha de fin debe ser igual o posterior a la fecha de inicio");
        }
    }

    protected abstract E nuevaEntidad();
    protected abstract void aplicar(E entidad, S solicitud);
    protected abstract R respuesta(E entidad);
}
