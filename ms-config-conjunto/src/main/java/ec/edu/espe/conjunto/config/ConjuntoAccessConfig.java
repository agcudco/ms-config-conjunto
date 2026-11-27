package ec.edu.espe.conjunto.config;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.net.URI;
import java.time.Duration;
import java.util.List;
import java.util.regex.Pattern;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpHeaders;
import org.springframework.http.client.JdkClientHttpRequestFactory;
import org.springframework.web.client.HttpClientErrorException;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;
import org.springframework.web.servlet.HandlerInterceptor;
import org.springframework.web.servlet.config.annotation.InterceptorRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

@Configuration
public class ConjuntoAccessConfig implements WebMvcConfigurer {

    private static final Pattern BEARER = Pattern.compile("Bearer [A-Za-z0-9._~-]+", Pattern.CASE_INSENSITIVE);
    private final URI usersMeUrl;
    private final RestClient usersClient;

    public ConjuntoAccessConfig(
            @Value("${app.security.users-me-url:http://localhost:3001/api/v1/auth/me}") URI usersMeUrl) {
        this.usersMeUrl = usersMeUrl;
        var httpClient = java.net.http.HttpClient.newBuilder()
                .connectTimeout(Duration.ofSeconds(2))
                .build();
        var requestFactory = new JdkClientHttpRequestFactory(httpClient);
        requestFactory.setReadTimeout(Duration.ofSeconds(3));
        this.usersClient = RestClient.builder().requestFactory(requestFactory).build();
    }

    @Override
    public void addInterceptors(InterceptorRegistry registry) {
        registry.addInterceptor(new RoleInterceptor()).addPathPatterns("/api/v1/**");
    }

    private class RoleInterceptor implements HandlerInterceptor {
        @Override
        public boolean preHandle(HttpServletRequest request, HttpServletResponse response, Object handler)
                throws java.io.IOException {
            String authorization = request.getHeader(HttpHeaders.AUTHORIZATION);
            if (authorization == null || !BEARER.matcher(authorization).matches()) {
                return unauthenticated(response);
            }

            CurrentUser user;
            try {
                user = usersClient.get().uri(usersMeUrl)
                        .header(HttpHeaders.AUTHORIZATION, authorization)
                        .retrieve().body(CurrentUser.class);
            } catch (HttpClientErrorException.Unauthorized | HttpClientErrorException.Forbidden ex) {
                return unauthenticated(response);
            } catch (RestClientException ex) {
                response.sendError(HttpServletResponse.SC_SERVICE_UNAVAILABLE);
                return false;
            }

            if (user == null || user.userId() == null || user.roles() == null) {
                response.sendError(HttpServletResponse.SC_SERVICE_UNAVAILABLE);
                return false;
            }
            if (user.roles().contains("GESTOR_CONJUNTO") || user.roles().contains("ADMIN")) {
                return true;
            }

            response.sendError(HttpServletResponse.SC_FORBIDDEN);
            return false;
        }

        private boolean unauthenticated(HttpServletResponse response) throws java.io.IOException {
            response.setHeader(HttpHeaders.WWW_AUTHENTICATE, "Bearer");
            response.sendError(HttpServletResponse.SC_UNAUTHORIZED);
            return false;
        }
    }

    public record CurrentUser(String userId, List<String> roles) {}
}
