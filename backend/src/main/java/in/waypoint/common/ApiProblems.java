package in.waypoint.common;

import java.net.URI;
import java.util.Locale;
import java.util.UUID;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.TypeMismatchException;
import org.springframework.dao.PessimisticLockingFailureException;
import org.springframework.http.HttpStatus;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.http.ProblemDetail;
import org.springframework.web.ErrorResponse;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

@RestControllerAdvice
public class ApiProblems {
    private static final Logger LOG = LoggerFactory.getLogger(ApiProblems.class);

    @ExceptionHandler(Exception.class)
    ProblemDetail failure(Exception failure, HttpServletRequest request, HttpServletResponse response) {
        if (failure instanceof ApiFailure api) {
            if (api.status() == HttpStatus.TOO_MANY_REQUESTS) response.setHeader("Retry-After", "900");
            return create(api.status(), api.code(), api.getMessage(), request);
        }
        if (failure instanceof PessimisticLockingFailureException) {
            return create(HttpStatus.SERVICE_UNAVAILABLE, "RETRY_LATER", "Retry the request shortly.", request);
        }
        if (failure instanceof TypeMismatchException || failure instanceof HttpMessageNotReadableException) {
            return create(HttpStatus.BAD_REQUEST, "INVALID_INPUT", "Check the request fields.", request);
        }
        if (failure instanceof ErrorResponse mvcError) {
            return switch (mvcError.getStatusCode().value()) {
                case 400 -> create(HttpStatus.BAD_REQUEST, "INVALID_INPUT", "Check the request fields.", request);
                case 404 -> create(HttpStatus.NOT_FOUND, "NOT_FOUND", "The requested resource was not found.", request);
                case 405 -> create(HttpStatus.METHOD_NOT_ALLOWED, "METHOD_NOT_ALLOWED", "Use a supported method.", request);
                case 413 -> create(HttpStatus.PAYLOAD_TOO_LARGE, "TOO_LARGE", "The request exceeds the size limit.", request);
                case 415 -> create(HttpStatus.UNSUPPORTED_MEDIA_TYPE, "UNSUPPORTED_TYPE", "Use a supported content type.", request);
                default -> internal(request, failure);
            };
        }
        return internal(request, failure);
    }

    private ProblemDetail internal(HttpServletRequest request, Exception failure) {
        ProblemDetail problem = create(HttpStatus.INTERNAL_SERVER_ERROR, "INTERNAL_ERROR", "The request could not be completed.", request);
        LOG.error("Request failed, traceId={}, exception={}", problem.getProperties().get("traceId"), failure.getClass().getName());
        return problem;
    }

    public static ProblemDetail create(HttpStatus status, String code, String detail, HttpServletRequest request) {
        var problem = ProblemDetail.forStatusAndDetail(status, detail);
        problem.setType(URI.create("urn:waypoint:error:" + code.toLowerCase(Locale.ROOT)));
        problem.setInstance(URI.create(request.getRequestURI()));
        problem.setProperty("code", code);
        problem.setProperty("traceId", UUID.randomUUID().toString());
        return problem;
    }
}
