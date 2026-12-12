package in.waypoint.configuration;

import com.fasterxml.jackson.databind.ObjectMapper;
import in.waypoint.common.ApiProblems;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;

import org.springframework.boot.autoconfigure.condition.ConditionalOnWebApplication;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.context.HttpSessionSecurityContextRepository;
import org.springframework.security.web.csrf.CsrfException;
import org.springframework.security.web.csrf.HttpSessionCsrfTokenRepository;

@ConditionalOnWebApplication(type = ConditionalOnWebApplication.Type.SERVLET)
@Configuration(proxyBeanMethods = false)
class HttpSecurityConfiguration {
    @Bean
    HttpSessionSecurityContextRepository sessions() {
        return new HttpSessionSecurityContextRepository();
    }

    @Bean
    HttpSessionCsrfTokenRepository csrfTokens() {
        var tokens = new HttpSessionCsrfTokenRepository();
        tokens.setHeaderName("X-CSRF-TOKEN");
        return tokens;
    }

    @Bean
    SecurityFilterChain routes(HttpSecurity http, HttpSessionSecurityContextRepository sessions,
                               HttpSessionCsrfTokenRepository csrfTokens, ObjectMapper json) throws Exception {
        return http.securityContext(context -> context.securityContextRepository(sessions))
            .csrf(csrf -> csrf.csrfTokenRepository(csrfTokens))
            .requestCache(cache -> cache.disable())
            .logout(logout -> logout.disable())
            .exceptionHandling(errors -> errors
                .authenticationEntryPoint((request, response, failure) -> problem(json, request, response,
                    HttpStatus.UNAUTHORIZED, "AUTH_REQUIRED", "Sign in to continue."))
                .accessDeniedHandler((request, response, failure) -> {
                    if (failure instanceof CsrfException) {
                        problem(json, request, response, HttpStatus.FORBIDDEN, "CSRF_INVALID",
                            "Refresh the form and try again.");
                    } else {
                        problem(json, request, response, HttpStatus.FORBIDDEN, "FORBIDDEN",
                            "This account cannot access the requested resource.");
                    }
                }))
            .authorizeHttpRequests(routes -> routes
                .requestMatchers(HttpMethod.GET, "/actuator/health", "/api/auth/csrf").permitAll()
                .requestMatchers(HttpMethod.GET, "/media/*").permitAll()
                .requestMatchers(HttpMethod.GET, "/api/destinations", "/api/destinations/*", "/api/starting-locations",
                    "/api/package-categories", "/api/packages", "/api/packages/*", "/api/packages/*/availability").permitAll()
                .requestMatchers(HttpMethod.POST, "/api/auth/register", "/api/auth/login",
                    "/api/admin/login").permitAll()
                .requestMatchers(HttpMethod.GET, "/api/auth/me").authenticated()
                .requestMatchers(HttpMethod.PATCH, "/api/auth/me/contact").hasRole("USER")
                .requestMatchers(HttpMethod.POST, "/api/auth/logout").authenticated()
                .requestMatchers("/api/admin/**").hasRole("ADMIN")
                .requestMatchers("/api/bookings", "/api/bookings/**").hasRole("USER")
                .anyRequest().denyAll())
            .build();
    }

    private static void problem(ObjectMapper json, HttpServletRequest request, HttpServletResponse response,
                                HttpStatus status, String code, String message) throws IOException {
        response.setStatus(status.value());
        response.setContentType(MediaType.APPLICATION_PROBLEM_JSON_VALUE);
        json.writeValue(response.getOutputStream(), ApiProblems.create(status, code, message, request));
    }
}
