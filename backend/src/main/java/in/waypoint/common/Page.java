package in.waypoint.common;

import java.util.List;

public record Page<T>(List<T> items, int page, int size, long totalElements, long totalPages) {
    public static <T> Page<T> of(List<T> items, int page, int size, long total) {
        return new Page<>(items, page, size, total, (total + size - 1) / size);
    }
}
