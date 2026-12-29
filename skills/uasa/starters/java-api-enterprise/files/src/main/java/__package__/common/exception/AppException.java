package {{package}}.common.exception;

/** A failure the caller can expect. The code is part of the API and stays stable. */
public class AppException extends RuntimeException {

    private static final long serialVersionUID = 1L;

    public enum Kind {
        INVALID,
        FORBIDDEN,
        NOT_FOUND,
        CONFLICT
    }

    private final Kind kind;
    private final String code;

    public AppException(Kind kind, String code, String message) {
        super(message);
        this.kind = kind;
        this.code = code;
    }

    public Kind kind() {
        return kind;
    }

    public String code() {
        return code;
    }
}
