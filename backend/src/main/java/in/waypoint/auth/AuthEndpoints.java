package in.waypoint.auth;

import java.nio.charset.StandardCharsets;
import java.util.List;
import java.util.UUID;

import in.waypoint.common.ApiFailure;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import org.springframework.boot.autoconfigure.condition.ConditionalOnWebApplication;
import org.springframework.http.HttpStatus;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.context.HttpSessionSecurityContextRepository;
import org.springframework.security.web.csrf.CsrfToken;
import org.springframework.security.web.csrf.HttpSessionCsrfTokenRepository;
import org.springframework.security.web.authentication.session.ChangeSessionIdAuthenticationStrategy;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@ConditionalOnWebApplication(type = ConditionalOnWebApplication.Type.SERVLET)
@RestController
class AuthEndpoints {
    record Login(@NotBlank @Email @Size(max = 254) String email,
                 @NotBlank @Size(max = 72) String password) {}
    record Token(String token) {}
    record Contact(@Size(max = 40) String contactNumber) {}

    private final Accounts accounts;
    private final AccountRepository repository;
    private final PasswordEncoder passwords;
    private final AttemptLimits limits;
    private final HttpSessionSecurityContextRepository sessions;
    private final HttpSessionCsrfTokenRepository csrf;
    private final String absentAccountHash;

    AuthEndpoints(Accounts accounts, AccountRepository repository, PasswordEncoder passwords, AttemptLimits limits,
                  HttpSessionSecurityContextRepository sessions, HttpSessionCsrfTokenRepository csrf) {
        this.accounts = accounts;
        this.repository = repository;
        this.passwords = passwords;
        this.limits = limits;
        this.sessions = sessions;
        this.csrf = csrf;
        this.absentAccountHash = passwords.encode(UUID.randomUUID().toString());
    }

    @GetMapping("/api/auth/csrf")
    Token csrf(CsrfToken token) {
        return new Token(token.getToken());
    }

    @PostMapping("/api/auth/register")
    @ResponseStatus(HttpStatus.CREATED)
    AccountView register(@Valid @RequestBody Accounts.Register input, HttpServletRequest request) {
        limits.register(request.getRemoteAddr());
        return accounts.register(input);
    }

    @PostMapping("/api/auth/login")
    AccountView signIn(@Valid @RequestBody Login input, HttpServletRequest request, HttpServletResponse response) {
        return login(input, request, response, false);
    }

    @PostMapping("/api/admin/login")
    AccountView adminLogin(@Valid @RequestBody Login input, HttpServletRequest request, HttpServletResponse response) {
        return login(input, request, response, true);
    }

    @GetMapping("/api/auth/me")
    AccountView me(@AuthenticationPrincipal AccountPrincipal principal) {
        return repository.findById(principal.id()).map(Account::view)
            .orElseThrow(() -> new ApiFailure(HttpStatus.UNAUTHORIZED, "AUTH_REQUIRED", "Sign in to continue."));
    }

    @PatchMapping("/api/auth/me/contact")
    AccountView updateContact(@AuthenticationPrincipal AccountPrincipal principal, @Valid @RequestBody Contact input) {
        return accounts.updateContact(principal.id(), input.contactNumber());
    }

    @PostMapping("/api/auth/logout")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void logout(HttpServletRequest request, HttpServletResponse response) {
        csrf.saveToken(null, request, response);
        var session = request.getSession(false);
        if (session != null) {
            session.invalidate();
        }
        SecurityContextHolder.clearContext();
    }

    private AccountView login(Login input, HttpServletRequest request, HttpServletResponse response, boolean adminOnly) {
        String email = Accounts.normalizeEmail(input.email());
        String ip = request.getRemoteAddr();
        limits.startLogin(ip, email);
        var account = repository.findByEmail(email).orElse(null);
        String hash = account == null ? absentAccountHash : account.passwordHash;
        if (input.password().getBytes(StandardCharsets.UTF_8).length > 72 || !passwords.matches(input.password(), hash)
                || account == null || (adminOnly && account.role != Account.Role.ADMIN)) {
            throw new ApiFailure(HttpStatus.UNAUTHORIZED, "INVALID_CREDENTIALS", "Check your email and password.");
        }
        limits.successfulLogin(ip, email);
        var authentication = UsernamePasswordAuthenticationToken.authenticated(
            new AccountPrincipal(account.id), null, List.of(new SimpleGrantedAuthority("ROLE_" + account.role.name())));
        new ChangeSessionIdAuthenticationStrategy().onAuthentication(authentication, request, response);
        csrf.saveToken(null, request, response);
        var context = SecurityContextHolder.createEmptyContext();
        context.setAuthentication(authentication);
        SecurityContextHolder.setContext(context);
        sessions.saveContext(context, request, response);
        return account.view();
    }
}
