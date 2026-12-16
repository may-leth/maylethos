package io.github.mayleth.maylethos.bugsweeper;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.time.Clock;

@Configuration
class BugsweeperConfig {
    @Bean
    Clock bugsweeperClock() {
        return Clock.systemUTC();
    }
}
