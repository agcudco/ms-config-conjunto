package ec.edu.espe.conjunto.dto;

import java.util.List;
import org.springframework.data.domain.Page;

public record PaginaDto<R>(List<R> datos, int pagina, int tamano, long total, int totalPaginas) {
    public static <R> PaginaDto<R> desde(Page<R> pagina) {
        return new PaginaDto<>(pagina.getContent(), pagina.getNumber() + 1, pagina.getSize(),
                pagina.getTotalElements(), pagina.getTotalPages());
    }
}
