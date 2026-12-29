package {{package}}.common.exception;

import java.util.List;

public record ErrorResponse(Detail error) {

    public record Detail(String code, String message, List<Field> details) {}

    public record Field(String path, String message) {}

    static ErrorResponse of(String code, String message) {
        return new ErrorResponse(new Detail(code, message, List.of()));
    }
}
