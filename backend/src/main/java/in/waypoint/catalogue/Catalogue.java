package in.waypoint.catalogue;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import in.waypoint.common.ApiFailure;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.math.BigDecimal;
import java.util.*;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Service;

@Service
public class Catalogue {
    public record Photo(String url, String alt) {}
    public record DestinationInput(@NotBlank @Size(max=120) String name,
        @NotNull @Pattern(regexp="[a-z0-9]+(?:-[a-z0-9]+)*") @Size(max=120) String slug,
        @NotBlank @Size(max=120) String region, @NotBlank @Size(max=400) String summary,
        @Size(max=6000) String description, UUID coverId, boolean active) {}

    public record PackageInput(@NotNull UUID destinationId, @NotBlank @Size(max=160) String name,
        @NotNull @Pattern(regexp="[a-z0-9]+(?:-[a-z0-9]+)*") @Size(max=140) String slug,
        @NotBlank @Size(max=100) String category, @NotBlank @Size(max=400) String summary,
        @NotBlank @Size(max=10000) String description, UUID coverId,
        @NotNull @Positive @Digits(integer=10,fraction=2) BigDecimal price,
        @Min(1) int minimum, @Min(1) @Max(365) int days, @Min(0) @Max(365) int nights,
        @Size(max=2000) String meals, @Size(max=2000) String accommodation, @Size(max=2000) String transportation,
        @Size(max=3000) String instructions, @Size(max=3000) String cancellation,
        @Size(max=50) List<@NotBlank @Size(max=1000) String> highlights,
        @Size(max=50) List<@NotBlank @Size(max=1000) String> inclusions,
        @Size(max=50) List<@NotBlank @Size(max=1000) String> exclusions,
        @Size(max=50) List<@NotBlank @Size(max=1000) String> itinerary,
        @Size(max=12) List<@NotNull UUID> gallery, boolean published, boolean featured,
        @Size(min=1,max=20) List<@NotBlank @Size(max=120) String> startingLocations) {}

    public record Search(String q, String destination, Integer travellers, BigDecimal minPrice, BigDecimal maxPrice,
                         Integer days, String category, Boolean meals, Boolean accommodation, Boolean transportation,
                         Boolean featured, String sort, Integer page, String startingLocation) {}
    public record Results(List<Map<String,Object>> items, long total, int page) {}

    private static final String DESTINATIONS = """
        SELECT d.id,d.name,d.slug,d.region,d.summary,d.description,d.active,d.cover_id AS "coverId",
               coalesce('/media/' || m.storage_key,d.seed_image) AS "imageUrl",
               coalesce(m.alt,d.seed_alt) AS "imageAlt", (m.id IS NULL AND d.seed_image IS NOT NULL) AS "seedImage"
        FROM destinations d LEFT JOIN media_assets m ON m.id=d.cover_id
        """;
    private static final String PACKAGE_FIELDS = """
        SELECT p.id,p.name,p.slug,p.category,p.summary,p.description,p.price,p.minimum,p.days,p.nights,
               p.meals,p.accommodation,p.transportation,p.instructions,p.cancellation,p.published,p.featured,p.archived,
               p.cover_id AS "coverId",p.destination_id AS "destinationId",d.name AS destination,d.slug AS "destinationSlug",
               coalesce('/media/' || m.storage_key,d.seed_image) AS "imageUrl",
               coalesce(m.alt,d.seed_alt) AS "imageAlt",coalesce(p.cover_id,d.cover_id) AS "snapshotCoverId",
               (m.id IS NULL AND d.seed_image IS NOT NULL) AS "seedImage",
               p.highlights::text,p.inclusions::text,p.exclusions::text,p.itinerary::text,
               p.starting_locations::text AS "startingLocations",
               to_json(p.gallery)::text AS "galleryIds",
               coalesce((SELECT jsonb_agg(jsonb_build_object('url','/media/' || g.storage_key,'alt',g.alt) ORDER BY u.position)
                         FROM unnest(p.gallery) WITH ORDINALITY AS u(id,position) JOIN media_assets g ON g.id=u.id), '[]')::text AS gallery
        """;
    private static final String PACKAGE_FROM = """
        FROM packages p JOIN destinations d ON d.id=p.destination_id
        LEFT JOIN media_assets m ON m.id=coalesce(p.cover_id,d.cover_id)
        """;
    private static final String PUBLIC = "p.published AND NOT p.archived AND d.active";

    private final JdbcClient db;
    private final ObjectMapper json;

    Catalogue(JdbcClient db, ObjectMapper json) {
        this.db = db;
        this.json = json;
    }

    public List<Map<String,Object>> destinations(String q, boolean admin) {
        return db.sql(DESTINATIONS + """
            WHERE (:admin OR d.active) AND strpos(lower(d.name),lower(:q)) > 0 ORDER BY d.name
            """).param("admin",admin).param("q",q == null ? "" : q.strip()).query().listOfRows();
    }

    public Map<String,Object> destination(String slug) {
        return db.sql(DESTINATIONS + "WHERE d.active AND d.slug=:slug")
            .param("slug",slug).query(new org.springframework.jdbc.core.ColumnMapRowMapper()).optional().orElseThrow(Catalogue::missing);
    }

    public Results search(Search s) {
        int page = Objects.requireNonNullElse(s.page(), 0);
        if (page < 0 || page > 10000 || (s.travellers() != null && s.travellers() < 1)
            || (s.days() != null && s.days() < 1)
            || (s.minPrice() != null && s.minPrice().signum() < 0)
            || (s.maxPrice() != null && s.maxPrice().signum() < 0)
            || (s.minPrice() != null && s.maxPrice() != null && s.minPrice().compareTo(s.maxPrice()) > 0)) {
            throw invalid("Check the traveller count, price range and duration.");
        }
        String where = "WHERE " + PUBLIC + " " + """
            AND (strpos(lower(d.name),lower(:q)) > 0 OR strpos(lower(p.name),lower(:q)) > 0
                 OR strpos(lower(p.summary),lower(:q)) > 0)
            AND (:destination = '' OR d.slug=:destination)
            AND (:startingLocation = '' OR EXISTS (
                SELECT 1 FROM jsonb_array_elements_text(p.starting_locations) AS start(location)
                WHERE lower(start.location)=lower(:startingLocation)
            ))
            AND p.minimum <= :travellers AND p.price >= :minPrice AND p.price <= :maxPrice
            AND (:days = 0 OR p.days=:days) AND (:category = '' OR p.category=:category)
            AND (NOT :meals OR nullif(btrim(p.meals),'') IS NOT NULL)
            AND (NOT :accommodation OR nullif(btrim(p.accommodation),'') IS NOT NULL)
            AND (NOT :transportation OR nullif(btrim(p.transportation),'') IS NOT NULL)
            AND (NOT :featured OR p.featured)
            """;
        Map<String,Object> args = Map.ofEntries(
            Map.entry("q", empty(s.q())), Map.entry("destination",empty(s.destination())),
            Map.entry("startingLocation",empty(s.startingLocation())),
            Map.entry("travellers",Objects.requireNonNullElse(s.travellers(), Integer.MAX_VALUE)),
            Map.entry("minPrice",Objects.requireNonNullElse(s.minPrice(),BigDecimal.ZERO)),
            Map.entry("maxPrice",Objects.requireNonNullElse(s.maxPrice(),new BigDecimal("9999999999.99"))),
            Map.entry("days",Objects.requireNonNullElse(s.days(),0)), Map.entry("category",empty(s.category())),
            Map.entry("meals",Boolean.TRUE.equals(s.meals())), Map.entry("accommodation",Boolean.TRUE.equals(s.accommodation())),
            Map.entry("transportation",Boolean.TRUE.equals(s.transportation())), Map.entry("featured",Boolean.TRUE.equals(s.featured())));
        String order = switch (empty(s.sort())) {
            case "price-asc" -> "p.price ASC";
            case "price-desc" -> "p.price DESC";
            case "duration-asc" -> "p.days ASC, p.nights ASC";
            case "duration-desc" -> "p.days DESC, p.nights DESC";
            case "newest" -> "p.created_at DESC";
            default -> "p.featured DESC, p.updated_at DESC";
        };
        long total = db.sql("SELECT count(*) " + PACKAGE_FROM + where).params(args).query(Long.class).single();
        var items = db.sql(PACKAGE_FIELDS + PACKAGE_FROM + where + " ORDER BY " + order
            + ", p.slug LIMIT 12 OFFSET :offset").params(args).param("offset",page*12).query().listOfRows();
        return new Results(items.stream().map(this::unpack).toList(),total,page);
    }

    public List<String> categories() {
        return db.sql("SELECT DISTINCT p.category " + PACKAGE_FROM + " WHERE " + PUBLIC + " ORDER BY p.category")
            .query(String.class).list();
    }

    public List<String> startingLocations() {
        return db.sql("""
            SELECT DISTINCT ON (lower(start.location)) start.location
            """ + PACKAGE_FROM + """
            CROSS JOIN LATERAL jsonb_array_elements_text(p.starting_locations) AS start(location)
            WHERE
            """ + PUBLIC + " ORDER BY lower(start.location), start.location")
            .query(String.class).list();
    }

    public Map<String,Object> packageBySlug(String slug, boolean lock) {
        return unpack(db.sql(PACKAGE_FIELDS + PACKAGE_FROM + "WHERE " + PUBLIC + " AND p.slug=:slug"
            + (lock ? " FOR SHARE OF p,d" : "")).param("slug",slug).query(new org.springframework.jdbc.core.ColumnMapRowMapper()).optional().orElseThrow(Catalogue::missing));
    }

    public List<Map<String,Object>> adminPackages(String q, String destination, String state) {
        return db.sql(PACKAGE_FIELDS + PACKAGE_FROM + """
            WHERE strpos(lower(p.name),lower(:q)) > 0 AND (:destination='' OR d.slug=:destination)
              AND (:state='' OR :state=CASE WHEN p.archived THEN 'archived' WHEN p.published THEN 'published' ELSE 'draft' END)
            ORDER BY p.updated_at DESC, p.slug
            """).param("q",empty(q)).param("destination",empty(destination)).param("state",empty(state))
            .query().listOfRows().stream().map(this::unpack).toList();
    }

    public Map<String,Object> adminPackage(UUID id) {
        return unpack(db.sql(PACKAGE_FIELDS + PACKAGE_FROM + "WHERE p.id=:id").param("id",id)
            .query(new org.springframework.jdbc.core.ColumnMapRowMapper()).optional().orElseThrow(Catalogue::missing));
    }

    public UUID saveDestination(UUID id, DestinationInput input) {
        try {
            if (id == null) {
                return db.sql("""
                    INSERT INTO destinations(name,slug,region,summary,description,cover_id,active)
                    VALUES(:name,:slug,:region,:summary,:description,:coverId,:active) RETURNING id
                    """).params(destinationParameters(input)).query(UUID.class).single();
            }
            changed(db.sql("""
                UPDATE destinations SET name=:name,slug=:slug,region=:region,summary=:summary,description=:description,
                  cover_id=:coverId,active=:active,updated_at=now() WHERE id=:id
                """).params(destinationParameters(input)).param("id",id).update());
            return id;
        } catch (DataIntegrityViolationException e) {
            throw invalid("Use a unique destination URL and choose an existing cover image.");
        }
    }

    public void destinationStatus(UUID id, boolean active) {
        changed(db.sql("UPDATE destinations SET active=:active,updated_at=now() WHERE id=:id")
            .param("active",active).param("id",id).update());
    }

    public UUID savePackage(UUID id, PackageInput input) {
        if (input.nights() > input.days()) throw invalid("Nights cannot exceed days.");
        List<String> locations = input.startingLocations() == null ? null
            : input.startingLocations().stream().map(String::strip).toList();
        if (locations != null && locations.stream().map(location -> location.toLowerCase(Locale.ROOT))
                .distinct().count() != locations.size()) {
            throw invalid("Enter each starting location only once.");
        }
        List<UUID> gallery = Objects.requireNonNullElse(input.gallery(), List.of());
        for (UUID image : gallery) {
            if (!db.sql("SELECT EXISTS(SELECT 1 FROM media_assets WHERE id=:id)").param("id",image).query(Boolean.class).single()) {
                throw invalid("Choose existing gallery images.");
            }
        }
        var values = """
            :destinationId,:name,:slug,:category,:summary,:description,:coverId,:price,:minimum,:days,:nights,
            :meals,:accommodation,:transportation,:instructions,:cancellation,CAST(:highlightsJson AS jsonb),
            CAST(:inclusionsJson AS jsonb),CAST(:exclusionsJson AS jsonb),CAST(:itineraryJson AS jsonb),
            CAST(:galleryArray AS uuid[]),:published,:featured,
            """;
        String startingLocations = id == null
            ? "coalesce(CAST(:startingLocations AS jsonb), '[\"Sangli\"]'::jsonb)"
            : "coalesce(CAST(:startingLocations AS jsonb), starting_locations)";
        try {
            var statement = db.sql(id == null ? """
                INSERT INTO packages(destination_id,name,slug,category,summary,description,cover_id,price,minimum,days,nights,
                  meals,accommodation,transportation,instructions,cancellation,highlights,inclusions,exclusions,itinerary,gallery,published,featured,starting_locations)
                VALUES (""" + values + startingLocations + ") RETURNING id" : """
                UPDATE packages SET (destination_id,name,slug,category,summary,description,cover_id,price,minimum,days,nights,
                  meals,accommodation,transportation,instructions,cancellation,highlights,inclusions,exclusions,itinerary,gallery,published,featured,starting_locations)
                = (""" + values + startingLocations + "), updated_at=now() WHERE id=:id RETURNING id")
                .params(packageParameters(input)).param("highlightsJson",encode(input.highlights())).param("inclusionsJson",encode(input.inclusions()))
                .param("exclusionsJson",encode(input.exclusions())).param("itineraryJson",encode(input.itinerary()))
                .param("startingLocations",locations == null ? null : encode(locations))
                .param("galleryArray","{" + String.join(",",gallery.stream().map(UUID::toString).toList()) + "}");
            if (id != null) statement.param("id",id);
            return statement.query(UUID.class).optional().orElseThrow(Catalogue::missing);
        } catch (DataIntegrityViolationException e) {
            throw invalid("Check the package URL, destination, cover image and publishing status.");
        }
    }

    public void packageStatus(UUID id, boolean published) {
        if (db.sql("""
            UPDATE packages SET published=:published,updated_at=now() WHERE id=:id AND NOT archived
            """).param("published",published).param("id",id).update() == 0) {
            throw invalid("The package does not exist or is archived.");
        }
    }

    public void archive(UUID id) {
        changed(db.sql("UPDATE packages SET archived=true,published=false,updated_at=now() WHERE id=:id")
            .param("id",id).update());
    }

    private Map<String,Object> destinationParameters(DestinationInput input) {
        var values = new LinkedHashMap<String,Object>();
        values.put("name",input.name());
        values.put("slug",input.slug());
        values.put("region",input.region());
        values.put("summary",input.summary());
        values.put("description",input.description());
        values.put("coverId",input.coverId());
        values.put("active",input.active());
        return values;
    }

    private Map<String,Object> packageParameters(PackageInput input) {
        var values = new LinkedHashMap<String,Object>();
        values.put("destinationId",input.destinationId());
        values.put("name",input.name());
        values.put("slug",input.slug());
        values.put("category",input.category());
        values.put("summary",input.summary());
        values.put("description",input.description());
        values.put("coverId",input.coverId());
        values.put("price",input.price());
        values.put("minimum",input.minimum());
        values.put("days",input.days());
        values.put("nights",input.nights());
        values.put("meals",input.meals());
        values.put("accommodation",input.accommodation());
        values.put("transportation",input.transportation());
        values.put("instructions",input.instructions());
        values.put("cancellation",input.cancellation());
        values.put("published",input.published());
        values.put("featured",input.featured());
        return values;
    }

    private String encode(List<String> values) {
        try { return json.writeValueAsString(Objects.requireNonNullElse(values,List.of())); }
        catch (JsonProcessingException failure) { throw new IllegalStateException(failure); }
    }

    private Map<String,Object> unpack(Map<String,Object> row) {
        var result = new LinkedHashMap<String,Object>(row);
        for (String field : List.of("highlights","inclusions","exclusions","itinerary","gallery","galleryIds","startingLocations")) {
            try { result.put(field,json.readTree((String) row.get(field))); }
            catch (JsonProcessingException failure) { throw new IllegalStateException(failure); }
        }
        return result;
    }

    static void changed(int rows) { if (rows == 0) throw missing(); }
    static ApiFailure missing() { return new ApiFailure(HttpStatus.NOT_FOUND,"NOT_FOUND","The destination or package could not be found."); }
    static ApiFailure invalid(String message) { return new ApiFailure(HttpStatus.BAD_REQUEST,"INVALID_INPUT",message); }
    static String empty(String value) { return value == null ? "" : value.strip(); }
}
