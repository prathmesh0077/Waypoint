package in.waypoint.booking;

import java.math.BigDecimal;
import java.util.Set;

final class BookingRules {
    private BookingRules() {}

    static BigDecimal total(BigDecimal price, int travellers) {
        return price.multiply(BigDecimal.valueOf(travellers));
    }

    static boolean permits(String previous, String next, String reason) {
        return switch (previous) {
            case "PENDING_PAYMENT" -> Set.of("CONFIRMED","REJECTED","CANCELLED").contains(next);
            case "CONFIRMED" -> "CANCELLED".equals(next) && reason != null && !reason.isBlank();
            default -> false;
        };
    }
}
