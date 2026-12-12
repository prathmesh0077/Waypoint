package in.waypoint.booking;

import java.math.BigDecimal;
import java.util.Map;
import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;

class PaymentLinksTest {
    private final Map<String,Object> booking = Map.of("reference","WP-ABC","packageName","Forest & Coast?",
        "travellers",2,"total",new BigDecimal("4998.00"));

    @Test void omitsTheUrlUntilConfigured() {
        var payment = new PaymentLinks("","","","","","").forBooking(booking,null);
        assertFalse(payment.containsKey("url"));
        assertEquals("WP-ABC",payment.get("reference"));
    }

    @Test void encodesValuesWithoutLeakingContactFields() {
        var payment = new PaymentLinks("https://docs.google.com/forms/d/e/demo/viewform",
            "entry.10","entry.20","entry.30","entry.40","").forBooking(booking,null);
        assertTrue(payment.get("url").toString().contains("entry.20=Forest%20%26%20Coast%3F"));
        assertTrue(payment.get("url").toString().contains("entry.40=4998.00"));
    }

    @Test void rejectsUrlsOutsideTheGoogleFormsResponderAllowlist() {
        for (String uri : new String[]{"http://forms.gle/demo","https://docs.google.com.example/forms/d/e/demo/viewform",
            "https://docs.google.com/forms/d/e/demo/edit","https://forms.gle@example.com/demo"}) {
            assertThrows(IllegalArgumentException.class,() -> new PaymentLinks(uri,"","","","",""));
        }
    }

    @Test void prefillsContactOnlyWhenTheProfileHasANumber() {
        var links = new PaymentLinks("https://docs.google.com/forms/d/e/demo/viewform?entry.50=sample",
            "entry.10","entry.20","entry.30","entry.40","entry.50");
        assertTrue(links.forBooking(booking,"+919876543210").get("url").toString().contains("entry.50=%2B919876543210"));
        assertFalse(links.forBooking(booking,null).get("url").toString().contains("entry.50="));
    }
}
