package {{package}}.shared.web;

import {{package}}.shared.AppException;
import java.util.List;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.web.ErrorResponseException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.method.annotation.MethodArgumentTypeMismatchException;
import org.springframework.web.servlet.resource.NoResourceFoundException;

/** The only place where a failure becomes an HTTP answer. */
@RestControllerAdvice
class ApiExceptionHandler {

    private static final Logger log = LoggerFactory.getLogger(ApiExceptionHandler.class);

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
    ResponseEntity<ErrorResponse> unexpected(Exception exception) {
        // Spring's own failures (wrong method, wrong media type) already know their status.
        if (exception instanceof org.springframework.web.ErrorResponse known && !(exception instanceof ErrorResponseException)) {
            return ResponseEntity.status(known.getStatusCode())
                    .headers(known.getHeaders())
                    .body(ErrorResponse.of("invalid_request", exception.getMessage()));
        }
        log.error("unexpected error", exception);
        return ResponseEntity.internalServerError()
                .body(ErrorResponse.of("internal_error", "Something went wrong."));
    }
}
