package {{package}};

import static com.tngtech.archunit.base.DescribedPredicate.describe;
import static com.tngtech.archunit.core.domain.JavaClass.Predicates.resideInAPackage;
import static com.tngtech.archunit.lang.syntax.ArchRuleDefinition.classes;
import static com.tngtech.archunit.lang.syntax.ArchRuleDefinition.noClasses;
import static com.tngtech.archunit.lang.syntax.ArchRuleDefinition.noMethods;
import static com.tngtech.archunit.library.Architectures.layeredArchitecture;
import static com.tngtech.archunit.library.modules.syntax.ModuleRuleDefinition.modules;

import com.tngtech.archunit.core.importer.ImportOption.DoNotIncludeTests;
import com.tngtech.archunit.junit.AnalyzeClasses;
import com.tngtech.archunit.junit.ArchTest;
import com.tngtech.archunit.lang.ArchRule;
import java.util.regex.Pattern;

/** The import rules of docs/ARCHITECTURE.md. Change both together, with a decision record. */
@AnalyzeClasses(packagesOf = Application.class, importOptions = DoNotIncludeTests.class)
class ArchitectureTest {

    private static final String ROOT = Application.class.getPackageName();
    private static final Pattern OPEN_PACKAGE =
            Pattern.compile(Pattern.quote(ROOT) + "\\.\\w+\\.(service|dto|entity)(\\..*)?");

    @ArchTest
    static final ArchRule LAYERS = layeredArchitecture()
            .consideringOnlyDependenciesInLayers()
            .layer("controller").definedBy(ROOT + ".*.controller..")
            .layer("service").definedBy(ROOT + ".*.service..")
            .optionalLayer("repository").definedBy(ROOT + ".*.repository..")
            .layer("entity").definedBy(ROOT + ".*.entity..")
            .optionalLayer("dto").definedBy(ROOT + ".*.dto..")
            .optionalLayer("mapper").definedBy(ROOT + ".*.mapper..")
            .optionalLayer("validator").definedBy(ROOT + ".*.validator..")
            .whereLayer("controller").mayNotBeAccessedByAnyLayer()
            .whereLayer("service").mayOnlyBeAccessedByLayers("controller")
            .whereLayer("repository").mayOnlyBeAccessedByLayers("service")
            .whereLayer("entity").mayOnlyBeAccessedByLayers("controller", "service", "repository", "mapper")
            .whereLayer("dto").mayOnlyBeAccessedByLayers("controller", "mapper")
            .whereLayer("mapper").mayOnlyBeAccessedByLayers("controller")
            .whereLayer("validator").mayOnlyBeAccessedByLayers("service")
            .as("Layers depend one way");

    @ArchTest
    static final ArchRule ENTITIES = classes()
            .that().resideInAPackage(ROOT + ".*.entity..")
            .should().onlyDependOnClassesThat().resideInAnyPackage("java..", ROOT + "..")
            .as("Entities are plain Java");

    @ArchTest
    static final ArchRule BUSINESS = noClasses()
            .that().resideInAnyPackage(ROOT + ".*.service..", ROOT + ".*.validator..", ROOT + ".*.entity..")
            .should().dependOnClassesThat()
            .resideInAnyPackage("org.springframework.http..", "org.springframework.web..", "org.springframework.data..",
                    "org.springframework.jdbc..", "jakarta.servlet..", "jakarta.persistence..", "java.sql..")
            .as("Business code knows no HTTP and no database");

    @ArchTest
    static final ArchRule ANSWERS = noMethods()
            .that().areDeclaredInClassesThat().resideInAPackage(ROOT + ".*.controller..")
            .should().haveRawReturnType(resideInAPackage(ROOT + ".*.entity.."))
            .as("Controllers answer with DTOs");

    @ArchTest
    static final ArchRule MODULES = modules()
            .definedByPackages(ROOT + ".(*)..")
            .should().onlyDependOnEachOtherThroughClassesThat(describe(
                    "are in service, dto or entity of a module, or in common",
                    type -> type.getPackageName().startsWith(ROOT + ".common")
                            || OPEN_PACKAGE.matcher(type.getPackageName()).matches()))
            .as("Modules use each other only through service, dto and entity");

    @ArchTest
    static final ArchRule COMMON = classes()
            .that().resideInAPackage(ROOT + ".common..")
            .should().onlyDependOnClassesThat(describe(
                    "are outside the modules",
                    type -> !type.getPackageName().startsWith(ROOT + ".")
                            || type.getPackageName().startsWith(ROOT + ".common")))
            .as("Common code does not know the modules");
}
