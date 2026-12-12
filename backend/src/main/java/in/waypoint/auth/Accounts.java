package in.waypoint.auth;

import java.nio.charset.StandardCharsets;
import java.util.Locale;
import java.util.UUID;

import in.waypoint.common.ApiFailure;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
class Accounts {
    record Register(
        @NotBlank @Email @Size(max = 254) String email,
        @NotBlank @Size(min = 12, max = 72) String password,
        @NotBlank @Size(max = 120) String displayName
    ) {}

    private final AccountRepository repository;
    private final PasswordEncoder encoder;

    Accounts(AccountRepository repository, PasswordEncoder encoder) {
        this.repository = repository;
        this.encoder = encoder;
    }

    @Transactional
    AccountView register(Register input) {
        String email = normalizeEmail(input.email());
        String name = input.displayName().strip();
        validatePassword(input.password());
        UUID id = UUID.randomUUID();
        if (repository.insert(id, email, name, encoder.encode(input.password()), "USER") == 0) {
            throw new ApiFailure(HttpStatus.CONFLICT, "EMAIL_IN_USE", "This email is already registered.");
        }
        return new AccountView(id, name, email, Account.Role.USER, null);
    }

    @Transactional
    AccountView updateContact(UUID accountId, String input) {
        var account = repository.findById(accountId)
            .orElseThrow(() -> new ApiFailure(HttpStatus.UNAUTHORIZED,"AUTH_REQUIRED","Sign in to continue."));
        account.contactNumber = normalizeContact(input);
        return account.view();
    }

    private static String normalizeContact(String input) {
        if (input == null || input.isBlank()) return null;
        String value = input.strip();
        String digits = value.replaceAll("[^0-9]","");
        if (!value.matches("\\+?[0-9() .-]+") || digits.length() < 7 || digits.length() > 15) {
            throw new ApiFailure(HttpStatus.BAD_REQUEST,"INVALID_CONTACT","Enter a contact number with 7 to 15 digits.");
        }
        return value.startsWith("+") ? "+" + digits : digits;
    }

    @Transactional
    void bootstrap(String inputEmail, String password) {
        String email = normalizeEmail(inputEmail);
        validatePassword(password);
        repository.insert(UUID.randomUUID(), email, "Waypoint administrator", encoder.encode(password), "ADMIN");
        if (repository.findByEmail(email).orElseThrow().role != Account.Role.ADMIN) {
            throw new IllegalStateException("Bootstrap email belongs to a traveller account");
        }
    }

    static String normalizeEmail(String email) {
        return email.strip().toLowerCase(Locale.ROOT);
    }

    static void validatePassword(String password) {
        if (password == null || password.isBlank() || password.length() < 12
                || password.getBytes(StandardCharsets.UTF_8).length > 72) {
            throw new ApiFailure(HttpStatus.BAD_REQUEST, "INVALID_INPUT", "Use a password of at least 12 characters and at most 72 bytes.");
        }
    }
}
