package io.github.mayleth.maylethos;

import org.junit.jupiter.api.Test;
import org.springframework.modulith.core.ApplicationModules;

class ModularityTests {

    private final ApplicationModules modules = ApplicationModules.of(MaylethosApiApplication.class);

    @Test
    void modules_currentStructure_respectModuleBoundaries() {
        modules.verify();
    }
}