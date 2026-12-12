package in.waypoint.booking;

import org.junit.jupiter.api.Test;
import java.math.BigDecimal;
import static org.junit.jupiter.api.Assertions.*;

class BookingRulesTest {
    @Test void computesAnExactInrTotal() {
        assertEquals(new BigDecimal("7497.00"), BookingRules.total(new BigDecimal("2499.00"), 3));
    }

    @Test void enforcesTheLifecycle() {
        assertTrue(BookingRules.permits("PENDING_PAYMENT", "CONFIRMED", null));
        assertFalse(BookingRules.permits("CONFIRMED", "CANCELLED", " "));
        assertTrue(BookingRules.permits("CONFIRMED", "CANCELLED", "Customer requested cancellation"));
        assertFalse(BookingRules.permits("REJECTED", "CONFIRMED", null));
    }
}
