package in.waypoint.media;

import in.waypoint.auth.AccountPrincipal;
import java.io.IOException;
import java.util.UUID;
import org.springframework.core.io.Resource;
import org.springframework.http.CacheControl;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

@RestController
class MediaEndpoints {
    private final MediaService media;

    MediaEndpoints(MediaService media) {
        this.media = media;
    }

    @PostMapping(path = "/api/admin/media/upload", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @ResponseStatus(HttpStatus.CREATED)
    MediaService.Image upload(@RequestParam MultipartFile file, @RequestParam String alt) throws IOException {
        return media.upload(file, alt);
    }

    @DeleteMapping("/api/admin/media/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void delete(@PathVariable UUID id) {
        media.delete(id);
    }

    @GetMapping("/media/{key}")
    ResponseEntity<Resource> image(@PathVariable String key, @RequestParam(required = false) Integer w,
                                   @AuthenticationPrincipal AccountPrincipal account, Authentication auth) throws IOException {
        boolean admin = auth != null && auth.getAuthorities().stream().anyMatch(role -> role.getAuthority().equals("ROLE_ADMIN"));
        var image = media.read(key, w, account == null ? null : account.id(), admin);
        return ResponseEntity.ok().contentType(MediaType.parseMediaType(image.contentType()))
            .cacheControl(CacheControl.noStore()).body(image.resource());
    }
}
