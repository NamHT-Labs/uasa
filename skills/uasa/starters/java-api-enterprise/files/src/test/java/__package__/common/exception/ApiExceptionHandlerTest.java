package {{package}}.common.exception;

import static org.assertj.core.api.Assertions.assertThat;

import jakarta.validation.constraints.Min;
import java.util.List;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import org.springframework.http.HttpStatusCode;
import org.springframework.test.web.servlet.assertj.MockMvcTester;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

class ApiExceptionHandlerTest {

    @RestController
    static class FailingController {

        @GetMapping("/page")
        int page(@RequestParam("number") @Min(1) int number) {
            return number;
        }

        @GetMapping("/status/{status}")
        void status(@PathVariable("status") int status) {
            throw new ResponseStatusException(HttpStatusCode.valueOf(status), "Said to the caller.");
        }

        @GetMapping("/no-reason")
        void noReason() {
            throw new ResponseStatusException(HttpStatusCode.valueOf(404));
        }

        @GetMapping("/bug")
        void bug() {
            throw new IllegalStateException("password=hunter2");
        }
    }

    private final MockMvcTester mvc = MockMvcTester.of(
            List.of(new FailingController()),
            builder -> builder.setControllerAdvice(new ApiExceptionHandler()).build());

    @Test
    void aParameterOutOfRangeIsAnInvalidRequest() {
        assertThat(mvc.get().uri("/page?number=0")).hasStatus(400)
                .bodyJson().extractingPath("$.error.code").isEqualTo("invalid_request");
    }

    @ParameterizedTest
    @CsvSource({"401, unauthenticated", "403, forbidden", "404, not_found", "409, conflict", "429, too_many_requests",
            "503, internal_error"})
    void aStatusExceptionKeepsItsStatus(int status, String code) {
        var result = mvc.get().uri("/status/" + status).exchange();
        assertThat(result).hasStatus(status).bodyJson().extractingPath("$.error.code").isEqualTo(code);
        assertThat(result).bodyJson().extractingPath("$.error.message").isEqualTo("Said to the caller.");
    }

    @Test
    void aStatusExceptionWithoutAReasonStillHasAMessage() {
        assertThat(mvc.get().uri("/no-reason")).hasStatus(404)
                .bodyJson().extractingPath("$.error.message").isEqualTo("The request failed.");
    }

    @Test
    void aBugDoesNotLeakIntoTheAnswer() {
        assertThat(mvc.get().uri("/bug")).hasStatus(500).bodyText()
                .contains("internal_error")
                .doesNotContain("hunter2", "IllegalStateException");
    }
}
