package ec.edu.espe.conjunto.repository;

import ec.edu.espe.conjunto.entity.BaseEntity;
import java.util.UUID;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.repository.NoRepositoryBean;

@NoRepositoryBean
public interface RegistroRepository<E extends BaseEntity> extends JpaRepository<E, UUID> {
    Page<E> findAllByDeletedAtIsNull(Pageable pageable);
}
