package {{package}}.tasks.validator;

import {{package}}.common.exception.AppException;
import {{package}}.common.exception.AppException.Kind;
import {{package}}.common.util.TextUtils;
import {{package}}.tasks.constant.TaskConstants;

/** Rules about input that the business sets. The shape of a request is checked on its DTO. */
public final class TaskValidator {

    private TaskValidator() {}

    /** The title as it is stored, or a failure. */
    public static String validTitle(String input) {
        String title = TextUtils.strip(input);
        if (title.isEmpty() || title.length() > TaskConstants.MAX_TITLE_LENGTH) {
            throw new AppException(
                    Kind.INVALID,
                    TaskConstants.TITLE_INVALID,
                    "A title has 1 to " + TaskConstants.MAX_TITLE_LENGTH + " characters.");
        }
        return title;
    }
}
