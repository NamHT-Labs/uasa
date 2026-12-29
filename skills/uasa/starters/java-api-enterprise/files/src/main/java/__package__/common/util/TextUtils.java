package {{package}}.common.util;

/** Only what at least two places need, or what has nothing to do with the business. */
public final class TextUtils {

    private TextUtils() {}

    public static String strip(String value) {
        return value == null ? "" : value.strip();
    }
}
