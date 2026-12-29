package {{package}}.tasks;

import static org.assertj.core.api.Assertions.assertThat;

import com.jayway.jsonpath.JsonPath;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.assertj.MockMvcTester;
import org.springframework.test.web.servlet.assertj.MvcTestResult;

@SpringBootTest
@AutoConfigureMockMvc
class TasksApiTest {

    @Autowired
    private MockMvcTester mvc;

    private MvcTestResult post(String path, String body) {
        return mvc.post().uri(path).contentType(MediaType.APPLICATION_JSON).content(body).exchange();
    }

    private static String read(MvcTestResult result, String path) throws Exception {
        return JsonPath.read(result.getResponse().getContentAsString(), path);
    }

    @Test
    void createsListsAndCompletesATask() throws Exception {
        MvcTestResult created = post("/tasks", "{\"title\": \"Write tests\"}");
        assertThat(created).hasStatus(201);
        String id = read(created, "$.id");

        assertThat(post("/tasks/" + id + "/complete", "")).hasStatus(200)
                .bodyJson().extractingPath("$.completedAt").isNotNull();
        assertThat(mvc.get().uri("/tasks")).bodyJson()
                .extractingPath("$.items[?(@.id == '" + id + "')].title").asArray().containsExactly("Write tests");

        MvcTestResult again = post("/tasks/" + id + "/complete", "");
        assertThat(again).hasStatus(409);
        assertThat(read(again, "$.error.code")).isEqualTo("task_already_completed");
    }

    @ParameterizedTest
    @CsvSource(delimiter = '|', textBlock = """
            /tasks            | {}             | 400 | invalid_request
            /tasks            | {bad           | 400 | invalid_request
            /tasks            | {"title": " "} | 422 | task_title_invalid
            /tasks/1/complete | {}             | 400 | invalid_request
            /nothing          | {}             | 404 | route_not_found
            /health           | {}             | 405 | invalid_request
            """)
    void failuresHaveAStableCode(String path, String body, int status, String code) throws Exception {
        MvcTestResult result = post(path, body);
        assertThat(result).hasStatus(status);
        assertThat(read(result, "$.error.code")).isEqualTo(code);
    }

    @Test
    void anUnknownTaskIsNotFound() throws Exception {
        MvcTestResult result = post("/tasks/" + UUID.randomUUID() + "/complete", "");
        assertThat(result).hasStatus(404);
        assertThat(read(result, "$.error.code")).isEqualTo("task_not_found");
    }
}
