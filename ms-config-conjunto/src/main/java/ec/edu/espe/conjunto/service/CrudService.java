package ec.edu.espe.conjunto.service;

import ec.edu.espe.conjunto.dto.PaginaDto;
import java.util.UUID;

public interface CrudService<S, R> {
    PaginaDto<R> listar(int pagina, int tamano);
    R obtener(UUID id);
    R crear(S solicitud);
    R actualizar(UUID id, S solicitud);
    void eliminar(UUID id);
}
