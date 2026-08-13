package com.nirvana.wastewise;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.data.mongodb.repository.config.EnableMongoRepositories;

@SpringBootApplication
@EnableMongoRepositories(basePackages = "com.nirvana.wastewise.repository")
public class NirvanaApplication {

	public static void main(String[] args) {
		SpringApplication.run(NirvanaApplication.class, args);
	}

}
