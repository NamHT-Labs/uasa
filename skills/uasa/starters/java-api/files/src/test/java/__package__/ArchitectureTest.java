package {{package}};

import static com.tngtech.archunit.base.DescribedPredicate.describe;
import static com.tngtech.archunit.base.DescribedPredicate.not;
import static com.tngtech.archunit.core.domain.JavaClass.Predicates.resideInAPackage;
import static com.tngtech.archunit.core.domain.JavaClass.Predicates.resideInAnyPackage;
import static com.tngtech.archunit.core.domain.JavaClass.Predicates.type;
import static com.tngtech.archunit.lang.syntax.ArchRuleDefinition.classes;
import static com.tngtech.archunit.lang.syntax.ArchRuleDefinition.noClasses;
import static com.tngtech.archunit.library.Architectures.layeredArchitecture;
import static com.tngtech.archunit.library.modules.syntax.ModuleRuleDefinition.modules;

import com.tngtech.archunit.core.importer.ImportOption.DoNotIncludeTests;
import com.tngtech.archunit.junit.AnalyzeClasses;
import com.tngtech.archunit.junit.ArchTest;
import com.tngtech.archunit.lang.ArchRule;
import java.util.regex.Pattern;
import org.springframework.stereotype.Service;

/** The import rules of docs/ARCHITECTURE.md. Change both together, with a decision record. */
@AnalyzeClasses(packagesOf = Application.class, importOptions = DoNotIncludeTests.class)
class ArchitectureTest {

    private static final String ROOT = Application.class.getPackageName();
    private static final Pattern TOP_PACKAGE = Pattern.compile(Pattern.quote(ROOT) + "\\.\\w+");

    @ArchTest
    static final ArchRule LAYERS = layeredArchitecture()
            .consideringOnlyDependenciesInLayers()
            .layer("domain").definedBy(ROOT + ".*.domain..")
            .layer("application").definedBy(ROOT + ".*.application..")
            .optionalLayer("infrastructure").definedBy(ROOT + ".*.infrastructure..")
            .optionalLayer("web").definedBy(ROOT + ".*.web..")
            .whereLayer("web").mayNotBeAccessedByAnyLayer()
            .whereLayer("infrastructure").mayNotBeAccessedByAnyLayer()
            .whereLayer("application").mayOnlyBeAccessedByLayers("infrastructure", "web")
            .as("Imports inside a module point inwards");

    @ArchTest
    static final ArchRule DOMAIN = classes()
            .that().resideInAPackage(ROOT + ".*.domain..")
            .should().onlyDependOnClassesThat().resideInAnyPackage("java..", ROOT + "..")
            .as("Domain code is plain Java");

    @ArchTest
    static final ArchRule APPLICATION = noClasses()
            .that().resideInAPackage(ROOT + ".*.application..")
            .should().dependOnClassesThat()
            .resideInAnyPackage("org.springframework.http..", "org.springframework.web..", "org.springframework.data..",
                    "org.springframework.jdbc..", "jakarta.servlet..", "jakarta.persistence..", "java.sql..")
            .as("Use cases know no HTTP and no database");

    @ArchTest
    static final ArchRule FRAMEWORK = noClasses()
            .that().resideInAPackage(ROOT + ".*.application..")
            .should().dependOnClassesThat(
                    resideInAnyPackage("org.springframework..", "com.fasterxml.jackson..", "tools.jackson..")
                            .and(not(type(Service.class)))
                            .and(not(resideInAPackage("org.springframework.transaction.annotation.."))))
            .as("Use cases use only @Service and @Transactional of Spring, and no Jackson");

    @ArchTest
    static final ArchRule MODULES = modules()
            .definedByPackages(ROOT + ".(*)..")
            .should().onlyDependOnEachOtherThroughClassesThat(describe(
                    "are in the top package of a module or in shared",
                    type -> type.getPackageName().startsWith(ROOT + ".shared")
                            || TOP_PACKAGE.matcher(type.getPackageName()).matches()))
            .as("Modules use each other only through their top package");

    @ArchTest
    static final ArchRule SHARED = classes()
            .that().resideInAPackage(ROOT + ".shared..")
            .should().onlyDependOnClassesThat(describe(
                    "are outside the modules",
                    type -> !type.getPackageName().startsWith(ROOT + ".")
                            || type.getPackageName().startsWith(ROOT + ".shared")))
            .as("Shared code does not know the modules");
}
