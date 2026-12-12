package in.waypoint.auth;

import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.util.HashMap;
import java.util.Map;

import in.waypoint.common.ApiFailure;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;

@Component
class AttemptLimits {
    private static final Duration WINDOW = Duration.ofMinutes(15);
    private static final int MAX_KEYS = 10000;
    private final Clock clock;
    private final Map<String, Window> windows = new HashMap<>();
    private record Window(Instant expires, int attempts) {}

    AttemptLimits(Clock clock) {
        this.clock = clock;
    }

    synchronized void startLogin(String address, String email) {
        charge("login-ip:" + address, 20);
        charge("login-email:" + email, 5);
    }

    synchronized void successfulLogin(String address, String email) {
        windows.remove("login-email:" + email);
        String key = "login-ip:" + address;
        windows.computeIfPresent(key, (ignored, window) -> new Window(window.expires(), window.attempts() - 1));
    }

    synchronized void register(String address) {
        charge("register-ip:" + address, 10);
    }

    private void charge(String key, int limit) {
        Instant now = clock.instant();
        windows.values().removeIf(value -> !now.isBefore(value.expires()));
        Window current = windows.get(key);
        if (current == null && windows.size() >= MAX_KEYS || current != null && current.attempts() >= limit) {
            throw new ApiFailure(HttpStatus.TOO_MANY_REQUESTS, "RATE_LIMITED", "Wait before trying again.");
        }
        windows.put(key, current == null ? new Window(now.plus(WINDOW), 1) :
            new Window(current.expires(), current.attempts() + 1));
    }
}
