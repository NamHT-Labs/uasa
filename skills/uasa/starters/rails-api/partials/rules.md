## Rules of the code

- Follow Rails first. A new kind of object needs a reason that Rails does not already answer.
- A rule about one record lives in its model, with a validation and, where possible, a database constraint.
- A service in `app/services/<plural>/<verb>.rb` exists only when there is more than one step: a lock, several models, or an outside system. It has one public method, `call`.
- Controllers read the request, call one thing and render. Queries are scopes on the model.
- No callbacks that leave the record (mail, jobs, API calls). That is what a service is for.
- Expected failures are `AppError` or Rails' own exceptions; `ApplicationController` turns them into HTTP.
- Migrations are reversible, and a committed one is never edited.
