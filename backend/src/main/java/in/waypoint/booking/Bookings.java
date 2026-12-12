package in.waypoint.booking;

import com.fasterxml.jackson.databind.JsonNode;
import in.waypoint.catalogue.Catalogue;
import in.waypoint.common.ApiFailure;
import jakarta.validation.constraints.*;
import java.math.BigDecimal;
import java.util.*;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
class Bookings {
    record Create(@NotBlank @Size(max=140) String slug, @Min(1) int travellers,
                  @NotNull @Positive BigDecimal expectedPrice, @NotNull UUID idempotencyKey,
                  @Size(max=120) String startingLocation) {}
    record Change(@NotBlank String status, boolean verified, @Size(max=150) String transactionReference,
                  @Size(max=2000) String notes, @Size(max=1000) String reason) {}
    record Review(String slug, String packageName, String destination, int travellers,
                  BigDecimal price, BigDecimal total, String terms, List<String> startingLocations) {}

    private static final String COLUMNS = """
        id,reference,package_id AS "packageId",destination_id AS "destinationId",package_name AS "packageName",
        destination_name AS destination,starting_location AS "startingLocation",image_url AS "imageUrl",image_alt AS "imageAlt",terms,
        customer_name AS "customerName",customer_email AS "customerEmail",travellers,price,total,status,reason,
        created_at AS "createdAt",updated_at AS "updatedAt"
        """;
    private static final String ADMIN_COLUMNS = COLUMNS + """
        ,transaction_reference AS "transactionReference",notes,verified_by AS "verifiedBy",verified_at AS "verifiedAt"
        """;
    private final JdbcClient db;
    private final Catalogue catalogue;
    private final PaymentLinks payment;

    Bookings(JdbcClient db, Catalogue catalogue, PaymentLinks payment) {
        this.db = db;
        this.catalogue = catalogue;
        this.payment = payment;
    }

    Review review(String slug, int travellers) {
        return review(catalogue.packageBySlug(slug,false),travellers);
    }

    private Review review(Map<String,Object> trip, int travellers) {
        int minimum = (int) trip.get("minimum");
        if (travellers < minimum) throw bad("This package requires at least " + minimum + " travellers.");
        BigDecimal price = (BigDecimal) trip.get("price");
        var locations = new ArrayList<String>();
        for (var location : (JsonNode) trip.get("startingLocations")) locations.add(location.asText());
        return new Review((String) trip.get("slug"),(String) trip.get("name"),(String) trip.get("destination"),
            travellers,price,BookingRules.total(price,travellers),(String) trip.get("cancellation"),List.copyOf(locations));
    }

    @Transactional
    Map<String,Object> create(UUID user, Create input) {
        // Serialize creation for this account. Retries see the committed booking before any live catalogue checks.
        db.sql("SELECT id FROM users WHERE id=:user FOR UPDATE").param("user",user).query(UUID.class).single();
        var existing = db.sql("SELECT " + COLUMNS + " FROM bookings WHERE user_id=:user AND idempotency_key=:key")
            .param("user",user).param("key",input.idempotencyKey()).query(new org.springframework.jdbc.core.ColumnMapRowMapper()).optional();
        if (existing.isPresent()) return withPayment(user,existing.get());

        var trip = catalogue.packageBySlug(input.slug(),true);
        var review = review(trip,input.travellers());
        String startingLocation = selectStartingLocation(review.startingLocations(), input.startingLocation());
        if (review.price().compareTo(input.expectedPrice()) != 0) {
            throw new ApiFailure(HttpStatus.CONFLICT,"PRICE_CHANGED","The package price changed. Review the new total before proceeding.");
        }
        String reference = "WP-" + UUID.randomUUID().toString().replace("-","").substring(0,16).toUpperCase(Locale.ROOT);
        var saved = db.sql("""
            INSERT INTO bookings(reference,user_id,package_id,destination_id,package_name,destination_name,
              starting_location,image_url,image_alt,cover_id,terms,customer_name,customer_email,travellers,price,total,status,idempotency_key)
            SELECT :reference,id,:packageId,:destinationId,:name,:destination,:startingLocation,:imageUrl,:imageAlt,:coverId,:terms,
              display_name,email,:travellers,:price,:total,'PENDING_PAYMENT',:key FROM users WHERE id=:user
            RETURNING """ + " " + COLUMNS)
            .param("reference",reference).param("user",user).param("packageId",trip.get("id"))
            .param("destinationId",trip.get("destinationId")).param("name",review.packageName()).param("destination",review.destination())
            .param("startingLocation",startingLocation)
            .param("imageUrl",trip.get("imageUrl")).param("imageAlt",trip.get("imageAlt")).param("coverId",trip.get("snapshotCoverId"))
            .param("terms",review.terms()).param("travellers",review.travellers()).param("price",review.price())
            .param("total",review.total()).param("key",input.idempotencyKey()).query().singleRow();
        history((UUID)saved.get("id"),user,null,"PENDING_PAYMENT",null);
        return withPayment(user,saved);
    }

    private static String selectStartingLocation(List<String> options, String requested) {
        if (requested == null) return options.getFirst();
        return options.stream().filter(option -> option.equalsIgnoreCase(requested.strip())).findFirst()
            .orElseThrow(() -> new ApiFailure(HttpStatus.BAD_REQUEST,"STARTING_LOCATION_UNAVAILABLE",
                "Choose an eligible starting location for this package."));
    }

    private Map<String,Object> withPayment(UUID user, Map<String,Object> booking) {
        var response = new LinkedHashMap<String,Object>(booking);
        if ("PENDING_PAYMENT".equals(booking.get("status"))) response.put("payment",paymentLink(user,booking));
        return response;
    }

    List<Map<String,Object>> own(UUID user) {
        return db.sql("SELECT " + COLUMNS + " FROM bookings WHERE user_id=:user ORDER BY created_at DESC,reference")
            .param("user",user).query().listOfRows();
    }

    Map<String,Object> own(UUID user, String reference) {
        return db.sql("SELECT " + COLUMNS + " FROM bookings WHERE user_id=:user AND reference=:reference")
            .param("user",user).param("reference",reference).query(new org.springframework.jdbc.core.ColumnMapRowMapper()).optional().orElseThrow(Bookings::missing);
    }

    Map<String,Object> payment(UUID user, String reference) {
        var booking = own(user,reference);
        if (!"PENDING_PAYMENT".equals(booking.get("status"))) {
            throw new ApiFailure(HttpStatus.CONFLICT,"PAYMENT_CLOSED","This booking is no longer awaiting payment.");
        }
        return paymentLink(user,booking);
    }

    private Map<String,Object> paymentLink(UUID user, Map<String,Object> booking) {
        String contact = db.sql("SELECT contact_number FROM users WHERE id=:user")
            .param("user",user).query(String.class).optional().orElse(null);
        return payment.forBooking(booking,contact);
    }

    List<Map<String,Object>> adminList(String q, String status, UUID packageId, UUID destinationId, boolean oldest) {
        return db.sql("SELECT " + ADMIN_COLUMNS + """
             FROM bookings WHERE (strpos(lower(reference),lower(:q)) > 0
              OR strpos(lower(customer_name),lower(:q)) > 0 OR strpos(lower(customer_email),lower(:q)) > 0)
              AND (:status='' OR status=:status)
              AND (CAST(:packageId AS uuid) IS NULL OR package_id=:packageId)
              AND (CAST(:destinationId AS uuid) IS NULL OR destination_id=:destinationId)
             ORDER BY created_at
            """ + (oldest ? " ASC" : " DESC") + ",reference")
            .param("q",Objects.toString(q,"").strip()).param("status",Objects.toString(status,""))
            .param("packageId",packageId).param("destinationId",destinationId).query().listOfRows();
    }

    Map<String,Object> adminDetail(String reference) {
        var result = new LinkedHashMap<>(adminRow(reference,false));
        result.put("history",db.sql("""
            SELECT h.previous_status AS "previousStatus",h.new_status AS "newStatus",u.display_name AS "changedBy",h.reason,
                   h.created_at AS "createdAt"
            FROM booking_status_history h JOIN users u ON u.id=h.changed_by
            WHERE h.booking_id=:id ORDER BY h.id
            """).param("id",result.get("id")).query().listOfRows());
        return result;
    }

    @Transactional
    Map<String,Object> change(UUID admin, String reference, Change input) {
        var row = adminRow(reference,true);
        String previous = (String)row.get("status");
        if (!BookingRules.permits(previous,input.status(),input.reason())) {
            throw new ApiFailure(HttpStatus.CONFLICT,"INVALID_TRANSITION","This status change is unavailable. Cancellation of a confirmed booking requires a reason.");
        }
        boolean confirming = "CONFIRMED".equals(input.status());
        if (confirming && !input.verified()) throw bad("Acknowledge that you verified the payment and received amount.");
        db.sql("""
            UPDATE bookings SET status=:status,reason=:reason,updated_at=now(),
                transaction_reference=coalesce(:transaction,transaction_reference), notes=coalesce(:notes,notes),
                verified_by=CASE WHEN :confirming THEN CAST(:admin AS uuid) ELSE verified_by END,
                verified_at=CASE WHEN :confirming THEN now() ELSE verified_at END
            WHERE id=:id
            """).param("status",input.status()).param("reason",input.reason()).param("transaction",input.transactionReference())
            .param("notes",input.notes()).param("confirming",confirming).param("admin",admin).param("id",row.get("id")).update();
        history((UUID)row.get("id"),admin,previous,input.status(),input.reason());
        return adminDetail(reference);
    }

    Map<String,Object> dashboard() {
        var result = new LinkedHashMap<>(db.sql("""
            SELECT (SELECT count(*) FROM packages) AS packages,
              (SELECT count(*) FROM packages WHERE published) AS published,
              (SELECT count(*) FROM destinations) AS destinations,
              count(*) FILTER (WHERE status='PENDING_PAYMENT') AS pending,
              count(*) FILTER (WHERE status='CONFIRMED') AS confirmed,
              coalesce(sum(total) FILTER (WHERE status='CONFIRMED'),0) AS value FROM bookings
            """).query().singleRow());
        result.put("recent",db.sql("SELECT " + COLUMNS + " FROM bookings ORDER BY created_at DESC,reference LIMIT 5").query().listOfRows());
        result.put("queue",db.sql("SELECT " + COLUMNS + " FROM bookings WHERE status='PENDING_PAYMENT' ORDER BY created_at,reference LIMIT 5").query().listOfRows());
        return result;
    }

    private Map<String,Object> adminRow(String reference, boolean lock) {
        return db.sql("SELECT " + ADMIN_COLUMNS + " FROM bookings WHERE reference=:reference" + (lock ? " FOR UPDATE" : ""))
            .param("reference",reference).query(new org.springframework.jdbc.core.ColumnMapRowMapper()).optional().orElseThrow(Bookings::missing);
    }

    private void history(UUID id, UUID actor, String previous, String next, String reason) {
        db.sql("""
            INSERT INTO booking_status_history(booking_id,changed_by,previous_status,new_status,reason)
            VALUES(:id,:actor,:previous,:next,:reason)
            """).param("id",id).param("actor",actor).param("previous",previous).param("next",next).param("reason",reason).update();
    }

    private static ApiFailure missing() {
        return new ApiFailure(HttpStatus.NOT_FOUND,"NOT_FOUND","Booking not found.");
    }
    private static ApiFailure bad(String message) {
        return new ApiFailure(HttpStatus.BAD_REQUEST,"INVALID_INPUT",message);
    }
}
