package in.waypoint;

import java.util.Arrays;

import org.springframework.boot.WebApplicationType;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.autoconfigure.security.servlet.UserDetailsServiceAutoConfiguration;

@SpringBootApplication(exclude = UserDetailsServiceAutoConfiguration.class)
public class WaypointApplication {
    public static void main(String[] args) {
        var application = new SpringApplication(WaypointApplication.class);
        boolean commandMode = Arrays.stream(args).anyMatch(arg -> arg.startsWith("--waypoint.command="));
        if (commandMode) {
            var commands = Arrays.stream(args).filter(arg -> arg.startsWith("--waypoint.command=")).toList();
            if (commands.size() != 1 || !java.util.Set.of("--waypoint.command=seed", "--waypoint.command=bootstrap-admin")
                    .contains(commands.getFirst())) {
                throw new IllegalArgumentException("Choose one supported Waypoint command");
            }
            application.setWebApplicationType(WebApplicationType.NONE);
        }
        var context = application.run(args);
        if (commandMode) {
            context.close();
        }
    }
}
