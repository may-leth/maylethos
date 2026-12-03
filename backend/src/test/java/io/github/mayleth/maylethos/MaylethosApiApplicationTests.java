package io.github.mayleth.maylethos;

import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.context.annotation.Import;

@Import(TestcontainersConfiguration.class)
@SpringBootTest
class MaylethosApiApplicationTests {

	@Test
	void contextLoads() {
	}

}
