   1. `{{package}}.<name>.entity` and `.constant`: records with their rules, limits and error codes. Plain JUnit tests.
   2. `repository`: the interface the module needs, and an in-memory implementation.
   3. `validator` and `service`: one service method per use case; input rules in the validator.
   4. `dto/request`, `dto/response` and `mapper`: the shape on the wire, and the translation from the entity.
   5. `controller`: one service call per endpoint, answering with DTOs. Test it with `MockMvc`.
   6. `package-info.java` in the top package, saying what the module owns. Create only the folders that get a file.
