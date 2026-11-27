package ec.edu.espe.conjunto.service;

import ec.edu.espe.conjunto.dto.EtapaRespuesta;
import ec.edu.espe.conjunto.dto.EtapaSolicitud;
import java.util.UUID;

public interface EtapaService extends CrudService<EtapaSolicitud, EtapaRespuesta> {
    String siguienteCodigo(UUID conjuntoId);
}
