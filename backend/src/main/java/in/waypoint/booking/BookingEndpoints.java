package in.waypoint.booking;

import in.waypoint.auth.AccountPrincipal;
import jakarta.validation.Valid;
import java.util.*;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
class BookingEndpoints {
    private final Bookings bookings;
    BookingEndpoints(Bookings bookings) { this.bookings = bookings; }

    @GetMapping("/api/bookings/review")
    Bookings.Review review(@RequestParam String slug, @RequestParam int travellers) {
        return bookings.review(slug,travellers);
    }
    @PostMapping("/api/bookings") @ResponseStatus(HttpStatus.CREATED)
    Map<String,Object> create(@AuthenticationPrincipal AccountPrincipal principal, @Valid @RequestBody Bookings.Create input) {
        return bookings.create(principal.id(),input);
    }
    @GetMapping("/api/bookings")
    List<Map<String,Object>> own(@AuthenticationPrincipal AccountPrincipal principal) { return bookings.own(principal.id()); }
    @GetMapping("/api/bookings/{reference}")
    Map<String,Object> own(@AuthenticationPrincipal AccountPrincipal principal,@PathVariable String reference) {
        return bookings.own(principal.id(),reference);
    }
    @GetMapping("/api/bookings/{reference}/payment-link")
    Map<String,Object> payment(@AuthenticationPrincipal AccountPrincipal principal,@PathVariable String reference) {
        return bookings.payment(principal.id(),reference);
    }
    @GetMapping("/api/admin/bookings")
    List<Map<String,Object>> admin(@RequestParam(required=false) String q,@RequestParam(required=false) String status,
        @RequestParam(required=false) UUID packageId,@RequestParam(required=false) UUID destinationId,
        @RequestParam(defaultValue="false") boolean oldest) {
        return bookings.adminList(q,status,packageId,destinationId,oldest);
    }
    @GetMapping("/api/admin/bookings/{reference}")
    Map<String,Object> admin(@PathVariable String reference) { return bookings.adminDetail(reference); }
    @PatchMapping("/api/admin/bookings/{reference}/status")
    Map<String,Object> change(@AuthenticationPrincipal AccountPrincipal admin,@PathVariable String reference,
        @Valid @RequestBody Bookings.Change input) { return bookings.change(admin.id(),reference,input); }
    @GetMapping("/api/admin/dashboard/summary")
    Map<String,Object> dashboard() { return bookings.dashboard(); }
}
