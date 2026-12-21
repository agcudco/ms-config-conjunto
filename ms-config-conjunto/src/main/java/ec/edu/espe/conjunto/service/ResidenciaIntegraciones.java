package ec.edu.espe.conjunto.service;

import ec.edu.espe.conjunto.exception.ReglaNegocioException;
import java.math.BigDecimal;
import java.time.Duration;
import java.time.LocalDate;
import java.util.UUID;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpHeaders;
import org.springframework.http.client.JdkClientHttpRequestFactory;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;
import org.springframework.web.context.request.RequestContextHolder;
import org.springframework.web.context.request.ServletRequestAttributes;

@Service
public class ResidenciaIntegraciones {
    private final RestClient client;
    private final String usuariosUrl;
    private final String solvenciaUrl;
    private final ec.edu.espe.conjunto.finanzas.FinanzasService finanzas;

    public ResidenciaIntegraciones(@Value("${app.security.users-me-url:http://localhost:3001/api/v1/auth/me}") String meUrl,
            @Value("${app.finanzas.solvencia-url:}") String solvenciaUrl, ec.edu.espe.conjunto.finanzas.FinanzasService finanzas) {
        this.usuariosUrl = meUrl.replaceFirst("/auth/me$", "/users/directorio-residentes");
        this.solvenciaUrl = solvenciaUrl;
        this.finanzas = finanzas;
        var factory = new JdkClientHttpRequestFactory(java.net.http.HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(2)).build());
        factory.setReadTimeout(Duration.ofSeconds(3));
        this.client = RestClient.builder().requestFactory(factory).build();
    }

    private String token() {
        var attrs = RequestContextHolder.getRequestAttributes();
        if (!(attrs instanceof ServletRequestAttributes request)) throw new ReglaNegocioException("No existe una sesión autenticada");
        return request.getRequest().getHeader(HttpHeaders.AUTHORIZATION);
    }
    public void usuarioActivo(UUID id) {
        try {
            Usuario user = client.get().uri(usuariosUrl + "/{id}", id).header(HttpHeaders.AUTHORIZATION, token()).retrieve().body(Usuario.class);
            if (user == null || !id.equals(user.id()) || !user.estado()) throw new ReglaNegocioException("El usuario no está activo");
        } catch (RestClientException e) { throw new ReglaNegocioException("No se pudo verificar el usuario activo en seguridad"); }
    }
    public void habilitarPortal(UUID id) {
        try {
            client.post().uri(usuariosUrl + "/{id}/portal",id).header(HttpHeaders.AUTHORIZATION,token()).retrieve().toBodilessEntity();
        } catch (RestClientException e) { throw new ReglaNegocioException("No se pudo habilitar el rol RESIDENTE en seguridad. Configure el portal y vuelva a intentar"); }
    }
    public void verificarSolvencia(UUID unidadId) {
        if(finanzas==null)throw new ReglaNegocioException("Servicio financiero no disponible");
        finanzas.verificarSolvencia(unidadId);
        if (solvenciaUrl.isBlank()) return;
        try {
            Solvencia estado = client.get().uri(solvenciaUrl, unidadId).header(HttpHeaders.AUTHORIZATION, token()).retrieve().body(Solvencia.class);
            if (estado == null || !unidadId.equals(estado.unidadId()) || !Boolean.TRUE.equals(estado.alDia()) || estado.saldoPendiente() == null || estado.saldoPendiente().signum() != 0 || !LocalDate.now(java.time.ZoneId.of("America/Guayaquil")).equals(estado.fechaConsulta())) {
                throw new ReglaNegocioException("La unidad tiene obligaciones pendientes o no cuenta con una verificación de solvencia vigente");
            }
        } catch (RestClientException e) { throw new ReglaNegocioException("No se pudo consultar la solvencia. Operación bloqueada"); }
    }
    public record Usuario(UUID id, boolean estado) {}
    public record Solvencia(UUID unidadId, Boolean alDia, BigDecimal saldoPendiente, LocalDate fechaConsulta) {}
}
