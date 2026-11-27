package ec.edu.espe.conjunto.repository;

import ec.edu.espe.conjunto.entity.ConjuntoHabitacional;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Repository;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface ConjuntoHabitacionalRepository extends RegistroRepository<ConjuntoHabitacional> {

    boolean existsByCodigoIgnoreCase(String codigo);

    Optional<ConjuntoHabitacional> findByIdAndDeletedAtIsNull(UUID id);
    Optional<ConjuntoHabitacional> findByCodigoIgnoreCaseAndDeletedAtIsNull(String codigo);
    Page<ConjuntoHabitacional> findAllByDeletedAtIsNull(Pageable pageable);
    boolean existsByCodigoIgnoreCaseAndDeletedAtIsNull(String codigo);
}
