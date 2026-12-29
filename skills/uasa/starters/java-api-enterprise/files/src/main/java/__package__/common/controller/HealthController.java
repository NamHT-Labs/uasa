package {{package}}.common.controller;

import {{package}}.common.constant.ApiPaths;
import java.util.Map;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
class HealthController {

    @GetMapping(ApiPaths.HEALTH)
    Map<String, String> health() {
        return Map.of("status", "ok");
    }
}
