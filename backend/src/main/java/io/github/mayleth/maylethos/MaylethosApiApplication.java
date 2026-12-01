package io.github.mayleth.maylethos;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.context.properties.ConfigurationPropertiesScan;

@SpringBootApplication
@ConfigurationPropertiesScan
public class MaylethosApiApplication {

	public static void main(String[] args) {
		SpringApplication.run(MaylethosApiApplication.class, args);
	}

}
