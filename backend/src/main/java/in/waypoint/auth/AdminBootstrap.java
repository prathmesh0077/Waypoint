package in.waypoint.auth;

import jakarta.validation.Validator;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.stereotype.Component;

@Component
@ConditionalOnProperty(name = "waypoint.command", havingValue = "bootstrap-admin")
class AdminBootstrap implements ApplicationRunner {
    private final Accounts accounts;
    private final Validator validator;
    private final String email;
    private final String password;

    AdminBootstrap(Accounts accounts, Validator validator, @Value("${ADMIN_BOOTSTRAP_EMAIL:}") String email,
                   @Value("${ADMIN_BOOTSTRAP_PASSWORD:}") String password) {
        this.accounts = accounts;
        this.validator = validator;
        this.email = email;
        this.password = password;
    }

    @Override
    public void run(ApplicationArguments args) {
        if (!validator.validate(new Accounts.Register(email.strip(), password, "Waypoint administrator")).isEmpty()) {
            throw new IllegalArgumentException("Set a valid bootstrap email and password via the environment");
        }
        accounts.bootstrap(email, password);
    }
}
