   1. `{{package}}.<name>.domain`: records and pure rules. Plain JUnit tests, no Spring.
   2. `application`: the port interfaces the module needs, and a `<Thing>Service` with one method per use case, tested with the in-memory adapter.
   3. `infrastructure`: the adapters behind the ports, package-private where possible.
   4. `web`: request and response records with validation, and a controller that calls one service method per endpoint. Test it with `MockMvc`.
   5. `package-info.java` in the top package, saying what the module owns. Put an interface next to it only when another module really needs one.
