package {{package}}.shared.web;

import {{package}}.shared.AppException;
import java.util.List;
import java.util.Objects;
import java.util.Set;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.http.HttpStatusCode;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.method.annotation.MethodArgumentTypeMismatchException;
import org.springframework.web.servlet.resource.NoResourceFoundException;

/** The only place where a failure becomes an HTTP answer. */
@RestControllerAdvice
class ApiExceptionHandler {

    private static final Logger log = LoggerFactory.getLogger(ApiExceptionHandler.class);

    /** Spring Security turns these into 401 or 403. Named by text, as it is not a dependency. */
    private static final Set<String> FOR_SECURITY = Set.of(
            "org.springframework.security.access.AccessDeniedException",
            "org.springframework.security.core.AuthenticationException");

    @ExceptionHandler
    ResponseEntity<ErrorResponse> expected(AppException exception) {
        HttpStatus status = switch (exception.kind()) {
            case INVALID -> HttpStatus.UNPROCESSABLE_CONTENT;
            case FORBIDDEN -> HttpStatus.FORBIDDEN;
            case NOT_FOUND -> HttpStatus.NOT_FOUND;
            case CONFLICT -> HttpStatus.CONFLICT;
        };
        return ResponseEntity.status(status).body(ErrorResponse.of(exception.code(), exception.getMessage()));
    }

    @ExceptionHandler
    ResponseEntity<ErrorResponse> invalid(MethodArgumentNotValidException exception) {
        List<ErrorResponse.Field> fields = exception.getBindingResult().getFieldErrors().stream()
                .map(error -> new ErrorResponse.Field(error.getField(), error.getDefaultMessage()))
                .toList();
        var detail = new ErrorResponse.Detail("invalid_request", "The request is not valid.", fields);
        return ResponseEntity.badRequest().body(new ErrorResponse(detail));
    }

    @ExceptionHandler({HttpMessageNotReadableException.class, MethodArgumentTypeMismatchException.class})
    ResponseEntity<ErrorResponse> unreadable() {
        return ResponseEntity.badRequest().body(ErrorResponse.of("invalid_request", "The request is not valid."));
    }

    @ExceptionHandler(NoResourceFoundException.class)
    ResponseEntity<ErrorResponse> noRoute() {
        return ResponseEntity.status(HttpStatus.NOT_FOUND)
                .body(ErrorResponse.of("route_not_found", "There is no such address."));
    }

    @ExceptionHandler(Exception.class)
    ResponseEntity<ErrorResponse> unexpected(Exception exception) throws Exception {
        if (isForSecurity(exception.getClass())) {
            throw exception;
        }
        // Spring's own failures (wrong method, ResponseStatusException and so on) already know their status.
        if (exception instanceof org.springframework.web.ErrorResponse known) {
            HttpStatusCode status = known.getStatusCode();
            if (status.is5xxServerError()) {
                log.error("server error", exception);
            }
            String message = Objects.toString(known.getBody().getDetail(), "The request failed.");
            return ResponseEntity.status(status)
                    .headers(known.getHeaders())
                    .body(ErrorResponse.of(codeOf(status.value()), message));
        }
        log.error("unexpected error", exception);
        return ResponseEntity.internalServerError()
                .body(ErrorResponse.of("internal_error", "Something went wrong."));
    }

    private static boolean isForSecurity(Class<?> type) {
        return type != null && (FOR_SECURITY.contains(type.getName()) || isForSecurity(type.getSuperclass()));
    }

    private static String codeOf(int status) {
        return switch (status) {
            case 401 -> "unauthenticated";
            case 403 -> "forbidden";
            case 404 -> "not_found";
            case 409 -> "conflict";
            case 429 -> "too_many_requests";
            default -> status < 500 ? "invalid_request" : "internal_error";
        };
    }
}
