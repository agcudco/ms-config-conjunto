package ec.edu.espe.conjunto.exception;

import java.util.UUID;

public class RecursoNoEncontradoException extends RuntimeException {
    public RecursoNoEncontradoException(Class<?> tipo, UUID id) {
        super("No se encontró " + tipo.getSimpleName() + " con ID " + id);
    }
}
