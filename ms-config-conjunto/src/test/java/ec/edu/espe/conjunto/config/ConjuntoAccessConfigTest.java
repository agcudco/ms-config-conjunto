package ec.edu.espe.conjunto.config;

import java.util.List;
import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;

class ConjuntoAccessConfigTest {
    @Test void permiteSoloConsultaPropiaAlResidente() {
        assertTrue(ConjuntoAccessConfig.autorizado(List.of("RESIDENTE"),"GET","/api/v1/mi-residencia"));
        assertFalse(ConjuntoAccessConfig.autorizado(List.of("RESIDENTE"),"POST","/api/v1/mi-residencia"));
        assertFalse(ConjuntoAccessConfig.autorizado(List.of("RESIDENTE"),"GET","/api/v1/unidades"));
        assertFalse(ConjuntoAccessConfig.autorizado(List.of("RESIDENTE"),"GET","/api/v1/residentes/unidades/otro-id"));
        assertFalse(ConjuntoAccessConfig.autorizado(List.of("RESIDENTE"),"GET","/api/v1/mi-residencia/otro-id"));
        assertFalse(ConjuntoAccessConfig.autorizado(List.of("CLIENTE"),"GET","/api/v1/mi-residencia"));
        assertTrue(ConjuntoAccessConfig.autorizado(List.of("GESTOR_CONJUNTO"),"POST","/api/v1/unidades"));
    }
}
