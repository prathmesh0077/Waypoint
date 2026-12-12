package in.waypoint.catalogue;

import jakarta.validation.Valid;
import java.util.*;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@RestController
class CatalogueEndpoints {
    record Active(boolean active) {}
    record Published(boolean published) {}
    record Saved(UUID id) {}

    private final Catalogue catalogue;
    CatalogueEndpoints(Catalogue catalogue) { this.catalogue = catalogue; }

    @GetMapping("/api/destinations")
    List<Map<String,Object>> destinations(@RequestParam(required=false) String q) { return catalogue.destinations(q,false); }
    @GetMapping("/api/destinations/{slug}")
    Map<String,Object> destination(@PathVariable String slug) { return catalogue.destination(slug); }
    @GetMapping("/api/packages")
    Catalogue.Results packages(@ModelAttribute Catalogue.Search search) { return catalogue.search(search); }
    @GetMapping("/api/package-categories")
    List<String> categories() { return catalogue.categories(); }
    @GetMapping("/api/starting-locations")
    List<String> startingLocations() { return catalogue.startingLocations(); }
    @GetMapping("/api/packages/{slug}")
    Map<String,Object> packageDetail(@PathVariable String slug) { return catalogue.packageBySlug(slug,false); }

    @GetMapping("/api/admin/destinations")
    List<Map<String,Object>> adminDestinations() { return catalogue.destinations(null,true); }
    @PostMapping("/api/admin/destinations") @ResponseStatus(HttpStatus.CREATED)
    Saved createDestination(@Valid @RequestBody Catalogue.DestinationInput input) { return new Saved(catalogue.saveDestination(null,input)); }
    @PutMapping("/api/admin/destinations/{id}")
    Saved updateDestination(@PathVariable UUID id,@Valid @RequestBody Catalogue.DestinationInput input) {
        return new Saved(catalogue.saveDestination(id,input));
    }
    @PatchMapping("/api/admin/destinations/{id}/status") @ResponseStatus(HttpStatus.NO_CONTENT)
    void setActive(@PathVariable UUID id,@RequestBody Active input) { catalogue.destinationStatus(id,input.active()); }

    @GetMapping("/api/admin/packages")
    List<Map<String,Object>> adminPackages(@RequestParam(required=false) String q,
        @RequestParam(required=false) String destination,@RequestParam(required=false) String state) {
        return catalogue.adminPackages(q,destination,state);
    }
    @GetMapping("/api/admin/packages/{id}")
    Map<String,Object> adminPackage(@PathVariable UUID id) { return catalogue.adminPackage(id); }
    @PostMapping("/api/admin/packages") @ResponseStatus(HttpStatus.CREATED)
    Saved createPackage(@Valid @RequestBody Catalogue.PackageInput input) { return new Saved(catalogue.savePackage(null,input)); }
    @PutMapping("/api/admin/packages/{id}")
    Saved updatePackage(@PathVariable UUID id,@Valid @RequestBody Catalogue.PackageInput input) {
        return new Saved(catalogue.savePackage(id,input));
    }
    @PatchMapping("/api/admin/packages/{id}/status") @ResponseStatus(HttpStatus.NO_CONTENT)
    void publish(@PathVariable UUID id,@RequestBody Published input) { catalogue.packageStatus(id,input.published()); }
    @PatchMapping("/api/admin/packages/{id}/archive") @ResponseStatus(HttpStatus.NO_CONTENT)
    void archive(@PathVariable UUID id) { catalogue.archive(id); }
}
