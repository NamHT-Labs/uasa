   1. `bin/rails generate model <Name> ...`: add `null: false`, foreign keys and unique indexes to the migration, then run `bin/rails db:migrate`.
   2. `app/models/<name>.rb`: validations, scopes and rules about the record itself. Test in `test/models`.
   3. `app/services/<names>/<verb>.rb`: only for operations with more than one step. Test in `test/services`.
   4. `app/serializers/<name>_serializer.rb`: exactly the fields the API shows.
   5. `app/controllers/<names>_controller.rb` and the route. Test status, body and error codes in `test/integration`.
