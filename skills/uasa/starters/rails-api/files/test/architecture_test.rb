# The rules of docs/ARCHITECTURE.md. Change both together, with a decision record.
# It reads the code without starting Rails, so it takes a fraction of a second.
require "minitest/autorun"
require "prism"

class ArchitectureTest < Minitest::Test
  ROOT = File.expand_path("..", __dir__)

  # Which folders of app/ the code in a folder may use. Its own folder and errors are always allowed.
  MAY_USE = {
    "controllers" => %w[models queries serializers services],
    "jobs"        => %w[models queries services],
    "services"    => %w[clients jobs mailers models queries],
    "queries"     => %w[models],
    "serializers" => %w[models],
    "mailers"     => %w[models],
    "clients"     => [],
    "models"      => []
  }.freeze

  # Methods are known by name, so those that Array and Hash have too (find, select, count) are not listed.
  QUERIES = %i[
    where rewhere joins left_joins left_outer_joins includes preload eager_load references
    order reorder reselect group having distinct limit offset from lock lock! unscope unscoped
    pluck pick ids exists? find_by find_by! sole find_sole_by find_each find_in_batches in_batches
    find_or_create_by find_or_create_by! create_or_find_by create_or_find_by! find_or_initialize_by
    average minimum maximum calculate find_by_sql count_by_sql
    update_all delete_all destroy_all delete_by destroy_by insert_all insert_all! upsert_all
    connection lease_connection with_connection select_all select_one select_value select_values select_rows
    exec_query execute transaction with_lock
  ].freeze
  WRITES = %i[
    save save! create create! update update! update_attribute update_column update_columns touch
    destroy destroy! delete insert insert! upsert increment! decrement! toggle!
    increment_counter decrement_counter update_counters
  ].freeze
  REACHES_OUT = %i[perform_now perform_later perform_all_later deliver_now deliver_now! deliver_later deliver_later!].freeze

  # HTTP libraries and sockets. Only app/clients names them.
  OUTSIDE = %w[Net HTTP HTTParty Faraday RestClient Excon Typhoeus TCPSocket].freeze

  MUST_NOT_CALL = {
    "controllers" => [ QUERIES, "a query belongs in a scope, a transaction in a service" ],
    "serializers" => [ QUERIES + WRITES, "a serializer only reads what it is given" ],
    "services"    => [ %i[params render redirect_to head], "a service knows nothing about HTTP" ],
    "models"      => [ %i[params render] + REACHES_OUT, "a model does not reach outside its record" ]
  }.freeze

  # Collects constants with their possible full names, and calls, each with its line.
  class Reader < Prism::Visitor
    attr_reader :constants, :calls

    def initialize
      @constants = []
      @calls = []
      @nesting = []
      super
    end

    def visit_module_node(node) = nest(node) { super }
    def visit_class_node(node) = nest(node) { super }

    def visit_constant_read_node(node)
      add_constant(node.name.to_s, node)
    end

    def visit_constant_path_node(node)
      add_constant(node.full_name.delete_prefix("::"), node)
    rescue Prism::ConstantPathNode::DynamicPartsInConstantPathError
      super
    end

    def visit_call_node(node)
      @calls << [ node.name, node.location.start_line ]
      super
    end

    private

    def nest(node)
      @nesting.push(node.constant_path.slice)
      yield
      @nesting.pop
    end

    def add_constant(name, node)
      scopes = @nesting.each_index.map { |i| @nesting[0..i].join("::") }
      @constants << [ [ *scopes.reverse.map { |scope| "#{scope}::#{name}" }, name ], node.location.start_line ]
    end
  end

  def test_code_uses_only_what_its_folder_may_use
    owners = files.to_h { |path| [ constant_of(path), folder_of(path) ] }

    assert_none(MAY_USE.flat_map do |folder, allowed|
      files_in(folder).flat_map do |path|
        read(path).constants.filter_map do |names, line|
          name = names.find { |candidate| owners.key?(candidate) }
          next if name.nil? || [ folder, "errors", *allowed ].include?(owners[name])

          "#{path}:#{line} uses #{name}: #{folder} may use only #{allowed.empty? ? "themselves" : allowed.join(", ")}"
        end
      end
    end)
  end

  def test_code_does_not_do_the_work_of_another_layer
    assert_none(MUST_NOT_CALL.flat_map do |folder, (forbidden, reason)|
      files_in(folder).flat_map do |path|
        read(path).calls.filter_map do |name, line|
          "#{path}:#{line} calls #{name}: #{reason}" if forbidden.include?(name)
        end
      end
    end)
  end

  def test_only_clients_talk_to_outside_systems
    assert_none((files - files_in("clients")).flat_map do |path|
      read(path).constants.filter_map do |names, line|
        "#{path}:#{line} uses #{names.last}: an outside system belongs in app/clients" if OUTSIDE.include?(names.last[/\A\w+/])
      end
    end)
  end

  def test_every_folder_of_app_has_a_rule
    unknown = Dir.glob("app/**/*.rb", base: ROOT).map { |path| folder_of(path) }.uniq - MAY_USE.keys - [ "errors" ]
    assert_none(unknown.map { |folder| "app/#{folder} has no rule: add it to MAY_USE and to docs/ARCHITECTURE.md" })
  end

  private

  def files = @files ||= Dir.glob("app/{#{[ *MAY_USE.keys, "errors" ].join(",")}}/**/*.rb", base: ROOT).sort
  def files_in(folder) = files.select { |path| folder_of(path) == folder }
  def folder_of(path) = path.split("/")[1]

  # Zeitwerk derives the constant from the path; "concerns" adds no namespace.
  def constant_of(path)
    parts = path.delete_suffix(".rb").split("/").drop(2)
    parts.shift if parts.first == "concerns"
    parts.map { |part| part.split("_").map(&:capitalize).join }.join("::")
  end

  def read(path)
    Reader.new.tap { |reader| Prism.parse_file(File.join(ROOT, path)).value.accept(reader) }
  end

  def assert_none(problems) = assert(problems.empty?, "\n#{problems.join("\n")}")
end
