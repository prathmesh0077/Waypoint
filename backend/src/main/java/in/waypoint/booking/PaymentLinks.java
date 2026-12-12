package in.waypoint.booking;

import java.net.URI;
import java.nio.charset.StandardCharsets;
import java.util.*;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import org.springframework.web.util.UriComponentsBuilder;
import org.springframework.web.util.UriUtils;

@Component
class PaymentLinks {
    private final URI form;
    private final Map<String,String> fields;

    PaymentLinks(@Value("${GOOGLE_FORM_URL:}") String form,
                 @Value("${GOOGLE_FORM_ENTRY_BOOKING_REFERENCE:}") String reference,
                 @Value("${GOOGLE_FORM_ENTRY_PACKAGE_NAME:}") String name,
                 @Value("${GOOGLE_FORM_ENTRY_TRAVELLER_COUNT:}") String travellers,
                 @Value("${GOOGLE_FORM_ENTRY_TOTAL_AMOUNT:}") String total,
                 @Value("${GOOGLE_FORM_ENTRY_CONTACT:}") String contact) {
        this.form = validate(form);
        fields = Map.of("reference", reference, "packageName", name, "travellers", travellers, "total", total,
            "contactNumber", contact);
        var configured = fields.values().stream().filter(s -> !s.isBlank()).toList();
        if (configured.stream().anyMatch(s -> !s.matches("entry\\.[0-9]+"))
                || new HashSet<>(configured).size() != configured.size()) {
            throw new IllegalArgumentException("Google Forms entry IDs must be distinct entry.<number> values");
        }
        if (this.form != null && this.form.getHost().equalsIgnoreCase("forms.gle") && !configured.isEmpty()) {
            throw new IllegalArgumentException("Use the full docs.google.com responder URL for prefilling");
        }
    }

    private static URI validate(String value) {
        if (value.isBlank()) return null;
        var uri = URI.create(value.strip());
        String host = Objects.toString(uri.getHost(),"").toLowerCase(Locale.ROOT);
        String path = Objects.toString(uri.getRawPath(),"");
        boolean responder = host.equals("docs.google.com")
            && path.matches("/forms/(?:u/[0-9]+/)?d/(?:e/)?[A-Za-z0-9_-]+/viewform");
        boolean shortLink = host.equals("forms.gle") && path.matches("/[A-Za-z0-9_-]+");
        if (!"https".equals(uri.getScheme()) || uri.getUserInfo() != null || uri.getPort() != -1
            || uri.getFragment() != null || (!responder && !shortLink)) {
            throw new IllegalArgumentException("GOOGLE_FORM_URL must be an approved HTTPS Google Forms responder URL");
        }
        return uri;
    }

    Map<String,Object> forBooking(Map<String,Object> booking, String contactNumber) {
        boolean prefilled = form != null && !fields.get("reference").isBlank();
        boolean contactFieldConfigured = form != null && !fields.get("contactNumber").isBlank();
        var result = new LinkedHashMap<String,Object>();
        result.put("reference",booking.get("reference"));
        result.put("prefilled",prefilled);
        result.put("contactFieldConfigured",contactFieldConfigured);
        result.put("contactPrefilled",contactFieldConfigured && contactNumber != null);
        if (form != null) {
            var builder = UriComponentsBuilder.fromUri(form);
            fields.forEach((field, entry) -> {
                if (entry.isBlank()) return;
                Object value = "contactNumber".equals(field) ? contactNumber : booking.get(field);
                if (value == null) builder.replaceQueryParam(entry);
                else builder.replaceQueryParam(entry, UriUtils.encode(value.toString(), StandardCharsets.UTF_8));
            });
            result.put("url", builder.build(true).toUriString());
        }
        return result;
    }
}
